"""Renderiza las partituras originales como bucles MP3. Requiere NumPy y FFmpeg.

Uso: python render.py RUTA_FFMPEG DIRECTORIO_DE_SALIDA
"""

import re
import subprocess
import sys
import wave
from pathlib import Path
from tempfile import TemporaryDirectory

import numpy as np

from scores import SCORES


RATE = 44100
PITCH_CLASSES = dict(zip('C D E F G A B'.split(), [0, 2, 4, 5, 7, 9, 11]))

# Golpes expresados en corcheas. Cada tupla indica tiempo, voz y acento.
PERCUSSION = {
    'pasillo': ((0, 'soft', .12), (2, 'brush', .12), (3, 'brush', .08), (4, 'brush', .14)),
    'sanjuanito': ((0, 'drum', .52), (1, 'brush', .19), (2, 'rim', .32), (2.5, 'drum', .23), (3.5, 'brush', .24)),
    'albazo': ((0, 'drum', .44), (1, 'brush', .20), (2, 'rim', .22), (3, 'drum', .34), (4, 'brush', .18), (5, 'rim', .29)),
    'pasacalle': ((0, 'drum', .53), (1, 'rim', .24), (1.5, 'brush', .18), (2, 'drum', .33), (2, 'rim', .22), (3, 'rim', .34), (3.5, 'brush', .24)),
    'bomba': ((0, 'bomba', .62), (1, 'brush', .25), (2, 'bomba', .34), (3, 'rim', .39), (4, 'bomba', .47), (4.5, 'brush', .19), (5, 'rim', .26)),
    'marimba': ((0, 'drum', .37), (1, 'brush', .25), (1.5, 'rim', .24), (2, 'brush', .23), (3, 'bomba', .48), (4, 'rim', .37), (5, 'brush', .22), (5.5, 'rim', .18)),
}

# Bajo y guitarra dibujan patrones independientes de la melodía.
BASS = {
    'pasillo': ((0, 0, 1.9), (3, 7, 1.0), (4, 0, 1.4)),
    'sanjuanito': ((0, 0, .88), (1.5, 7, .4), (2, 0, .76), (3, 7, .8)),
    'albazo': ((0, 0, 1.55), (2, 7, .82), (3, 0, .78), (4.5, 7, .78)),
    'pasacalle': ((0, 0, .9), (1, 7, .65), (2, 0, .9), (3, 7, .75)),
    'bomba': ((0, 0, 1.55), (2, 7, .78), (3.5, 12, .88), (5, 7, .77)),
    'marimba': ((0, 0, .87), (1, 7, .8), (2.5, 0, .92), (4, 7, .87), (5, 12, .6)),
}
GUITAR = {
    'pasillo': ((1, 0, .48), (2, 1, .67), (2.5, 2, .46), (3, 0, .40), (4, 1, .62), (5, 2, .44)),
    'sanjuanito': ((.5, 2, .46), (1, -1, .63), (1.5, 1, .43), (2.5, 2, .46), (3.25, -1, .68)),
    'albazo': ((1, 2, .56), (2, -1, .62), (3.5, 1, .40), (4, -1, .68), (5, 2, .51)),
    'pasacalle': ((.5, 2, .45), (1, -1, .62), (2, 1, .38), (2.5, 2, .52), (3, -1, .74)),
    'bomba': ((.5, 2, .43), (1, -1, .58), (2.5, 1, .54), (3.5, -1, .71), (4.5, 2, .52), (5, -1, .55)),
    'marimba': ((.5, 1, .50), (1.5, 2, .60), (2, 0, .55), (3.5, 1, .64), (4.5, 2, .58), (5, 0, .51)),
}
LEADS = {
    'pasillo': ('requinto', 'flute', 'requinto', 'flute'),
    'sanjuanito': ('flute', 'reed', 'flute', 'reed'),
    'albazo': ('flute', 'requinto', 'flute', 'reed'),
    'pasacalle': ('reed', 'requinto', 'reed', 'reed'),
    'bomba': ('requinto', 'flute', 'requinto', 'reed'),
    'marimba': ('marimba', 'marimba', 'marimba', 'marimba'),
}


def note_number(note):
    letter, accidental, octave = re.fullmatch(r'([A-G])([#b]?)(\d)', note).groups()
    return 12 * (int(octave) + 1) + PITCH_CLASSES[letter] + {'': 0, '#': 1, 'b': -1}[accidental]


def parse_score(score, beats):
    for bar in score.strip().splitlines():
        name, notes = map(str.strip, bar.split('|'))
        root, quality = re.fullmatch(r'([A-G][#b]?)(m|7)?', name).groups()
        bass = note_number(root + '2')
        if bass > 45:
            bass -= 12
        third = 3 if quality == 'm' else 4
        chord = (bass + 12, bass + 12 + third, bass + 19)
        if quality == '7':
            chord = (*chord, bass + 22)
        melody = []
        time = 0
        for token in notes.split():
            pitch, length = token.split('/')
            length = float(length)
            if pitch != '.':
                melody.append((time, note_number(pitch), length))
            time += length
        if time != beats:
            raise ValueError(f'Compás de {time} corcheas, requiere {beats}: {bar}')
        yield bass, chord, melody


def instrument(voice, pitch, length, rng):
    release = .18 if voice == 'marimba' else .065
    time = np.arange(round((length + release) * RATE)) / RATE
    frequency = 440 * 2 ** ((pitch - 69) / 12)
    phase = 2 * np.pi * frequency * time
    if voice in ('flute', 'reed'):
        vibrato = 1 - np.exp(-time * 8)
        p = phase + .20 * vibrato * np.sin(time * 32) + .03 * np.sin(time * 11)
        if voice == 'flute':
            signal = np.sin(p) + .26 * np.sin(2 * p) + .12 * np.sin(3 * p) + .06 * rng.normal(size=len(time))
        else:
            signal = .88 * np.sin(p) + .27 * np.sin(2 * p) + .24 * np.sin(3 * p) + .09 * np.sin(5 * p)
            signal += .16 * np.sin(p + time * 10)
        attack = .019
    elif voice == 'marimba':
        signal = np.sin(phase) * np.exp(-time * 4.7)
        signal += .24 * np.sin(phase * 4.02) * np.exp(-time * 19)
        signal += .11 * np.sin(phase * 9.55) * np.exp(-time * 37)
        attack = .004
    else:
        decay = {'bass': 3.0, 'guitar': 5.3, 'requinto': 4.7}[voice]
        brightness = {'bass': .56, 'guitar': .92, 'requinto': 1.15}[voice]
        signal = np.sin(phase) * np.exp(-time * decay)
        for harmonic, level in ((2, .47), (3, .23), (4, .17), (5, .083), (7, .044)):
            signal += brightness * level * np.sin(phase * harmonic * (1 + harmonic * .00014)) * np.exp(-time * (decay + harmonic * 2))
        signal += .055 * rng.normal(size=len(time)) * np.exp(-time * 65)
        if voice == 'requinto':
            signal += .19 * np.sin(phase * 1.0019 + .3) * np.exp(-time * decay * 1.3)
        attack = .005
    envelope = np.minimum(time / attack, 1) * np.clip((length + release - time) / release, 0, 1) ** 1.8
    return signal * envelope


def drum(voice, rng):
    time = np.arange(round(.25 * RATE)) / RATE
    noise = rng.normal(size=len(time))
    high = noise - np.roll(noise, 1)
    if voice == 'brush':
        signal = .58 * high * np.exp(-time * 70)
    elif voice == 'rim':
        signal = (.36 * high + .4 * np.sin(2 * np.pi * 1540 * time)) * np.exp(-time * 63)
    else:
        bass = {'drum': 78, 'bomba': 105, 'soft': 115}[voice]
        p = 2 * np.pi * (bass * time + 32 * (1 - np.exp(-time * 32)) / 32)
        signal = .85 * np.sin(p) * np.exp(-time * 23)
        signal += .27 * np.sin(p * 1.68) * np.exp(-time * 31) + .24 * high * np.exp(-time * 80)
    envelope = np.minimum(time / .003, 1) * np.clip((.25 - time) / .019, 0, 1)
    return signal * envelope


def render(beats, tempo, style, score):
    sheet = list(parse_score(score, beats))
    step = 60 / tempo
    rng = np.random.default_rng(2271)
    mix = np.zeros((round(RATE * step * beats * len(sheet) * 2), 2))

    def add(waveform, offset, gain, pan=0):
        offset = round(RATE * offset) % len(mix)
        waveform = waveform[:, None] * gain * np.sqrt([(1-pan)*.5, (1+pan)*.5])
        split = len(mix) - offset
        mix[offset:offset + len(waveform)] += waveform[:split]
        if len(waveform) > split:
            mix[:len(waveform) - split] += waveform[split:]

    for cycle in range(2):
        for index, (root, chord, melody) in enumerate(sheet):
            bar = ((cycle * len(sheet)) + index) * beats * step
            lead = LEADS[style][cycle * 2 + index // 8]
            for onset, note, length in melody:
                start = bar + onset * step + rng.uniform(.003, .011)
                end = length * step * (.84 if lead == 'reed' else .92)
                gain = (.63 if lead == 'requinto' else .48) * rng.uniform(.86, 1.13)
                add(instrument(lead, note, end, rng), start, gain, .12)
                if cycle and (index % 4 in (1, 2) and onset in (0, 2, 3)):
                    reply = 'marimba' if style == 'marimba' else 'requinto'
                    add(instrument(reply, note-12, end, rng), start+.015, .17, -.44)
            for onset, interval, length in BASS[style]:
                add(instrument('bass', root+interval, length*step, rng), bar+onset*step, .48 if onset == 0 else .35)
            for onset, voice, velocity in GUITAR[style]:
                if style == 'marimba':
                    add(instrument('marimba', chord[voice]+12, step*.87, rng), bar+onset*step, .33*velocity, -.42)
                    continue
                notes = chord if voice == -1 else (chord[voice]+12,)
                for string, note in enumerate(notes):
                    start = bar + onset * step + .007 + string * .009 + rng.uniform(0,.007)
                    chord_gain = (.36 if len(notes) == 1 else .20) * velocity
                    add(instrument('guitar', note, step*.94, rng), start, chord_gain, -.39)
            for onset, voice, velocity in PERCUSSION[style]:
                add(drum(voice, rng), bar+onset*step+rng.uniform(.002,.012), velocity, .36 if voice == 'brush' else -.1)
            if cycle and index % 4 == 3:
                add(drum('rim',rng), bar+(beats-.5)*step, .16, .40)

    # Las reflexiones envuelven el final del bucle y preservan las colas de los instrumentos.
    for delay, gain in ((.033, .10), (.076, .065), (.137, .043), (.207, .025)):
        mix += gain * np.roll(mix[:, ::-1], round(delay*RATE), axis=0)
    mix -= mix.mean(axis=0)
    mix *= .125 / np.sqrt(np.mean(mix**2))
    return np.tanh(mix * 1.25) * .8


def main(encoder, target):
    target.mkdir(parents=True, exist_ok=True)
    with TemporaryDirectory() as temp:
        wav_path = Path(temp) / 'track.wav'
        for file, (beats, tempo, style, script) in SCORES.items():
            audio = render(beats, tempo, style, script)
            with wave.open(str(wav_path), 'wb') as wav:
                wav.setparams((2, 2, RATE, 0, 'NONE', 'not compressed'))
                wav.writeframes(np.round(audio*32767).astype('<i2').tobytes())
            subprocess.run([str(encoder), '-hide_banner', '-loglevel', 'error', '-y', '-i', str(wav_path),
                            '-c:a', 'libmp3lame', '-q:a', '4', '-metadata', 'album=Plaza en Juego',
                            str(target / f'{file}.mp3')], check=True)
            rms = 20 * np.log10(np.sqrt(np.mean(audio**2)))
            print(f'{file}: {len(audio)/RATE:.2f} s, RMS {rms:.1f} dB, peak {np.max(np.abs(audio)):.3f}')


if __name__ == '__main__':
    main(Path(sys.argv[1]).resolve(), Path(sys.argv[2]))
