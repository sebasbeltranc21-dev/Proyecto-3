"""Melodías y armonías originales de Plaza en Juego.

Cada línea es un compás: acorde | nota/duración, en corcheas. El punto es un silencio.
Las segundas vueltas cambian la instrumentación y añaden contracantos.
"""

SCORES = {
    'pasillo-de-la-plaza': (6, 194, 'pasillo', '''
Am | E5/1 A5/2 G5/1 E5/1 C5/1
Dm | D5/1 F5/2 A5/1 F5/1 E5/1
G7 | D5/1 G5/1 B5/2 A5/1 G5/1
C  | E5/3 G5/1 E5/1 D5/1
F  | C5/1 F5/1 A5/2 G5/1 F5/1
Dm | E5/1 F5/2 D5/1 A4/1 D5/1
E7 | B4/1 D5/1 G#5/2 F5/1 D5/1
Am | C5/1 B4/1 A4/3 ./1
C  | G5/1 C6/2 B5/1 G5/1 E5/1
G7 | D5/1 G5/2 B5/1 A5/1 F5/1
Am | E5/1 A5/1 C6/2 B5/1 A5/1
Em | B5/1 G5/2 E5/2 ./1
F  | A5/1 C6/1 A5/2 G5/1 E5/1
Dm | F5/1 A5/1 F5/2 E5/1 D5/1
E7 | B4/1 D5/1 E5/1 G#5/1 F5/1 D5/1
Am | C5/1 E5/1 A5/3 ./1
'''),
    'ronda-de-piedra': (4, 216, 'sanjuanito', '''
Dm | A4/.5 D5/.5 F5/1 E5/1 D5/1
Dm | A4/1 D5/.5 E5/.5 F5/1 A5/1
F  | C6/1 A5/1 F5/.5 G5/.5 A5/1
C  | G5/1 E5/1 C5/1 ./1
Dm | D5/.5 E5/.5 F5/1 A5/1 F5/1
Bb | Bb5/1 A5/.5 F5/.5 D5/1 F5/1
Am | E5/1 A5/1 G5/.5 E5/.5 C5/1
Dm | D5/2 F5/.5 E5/.5 D5/1
F  | A5/.5 A5/.5 C6/1 A5/1 F5/1
C  | G5/.5 E5/.5 G5/1 C6/1 G5/1
Dm | F5/.5 A5/.5 D6/1 C6/1 A5/1
Bb | Bb5/1 F5/.5 E5/.5 D5/1 ./1
Gm | G5/.5 A5/.5 Bb5/1 G5/1 D5/1
Dm | F5/1 E5/.5 F5/.5 A5/1 F5/1
A7 | E5/.5 C#5/.5 B4/1 C#5/1 E5/1
Dm | D5/1 A4/1 D5/1 ./1
'''),
    'viento-de-altura': (6, 246, 'albazo', '''
Em | E5/1 G5/1 B5/2 A5/1 G5/1
D  | F#5/1 A5/1 F#5/1 E5/1 D5/2
C  | E5/1 G5/1 C6/2 B5/1 G5/1
B7 | F#5/1 B5/1 A5/1 D#5/2 ./1
Em | E5/1 G5/1 B5/1 E6/1 D6/1 B5/1
G  | D6/2 B5/1 G5/1 A5/1 B5/1
Am | C6/1 A5/1 E5/1 G5/1 A5/2
B7 | F#5/1 A5/1 F#5/1 D#5/1 B4/1 ./1
Em | E5/2 B5/1 E6/2 B5/1
D  | D6/1 C6/1 A5/1 F#5/1 A5/2
G  | B5/1 D6/1 E6/1 D6/1 B5/1 G5/1
C  | C6/2 G5/1 E5/1 G5/2
Am | A5/2 E5/1 A5/1 G5/1 C5/1
Em | E5/1 G5/1 B5/1 G5/1 E5/2
B7 | F#5/1 A5/1 B5/1 A5/1 F#5/1 D#5/1
Em | E5/2 G5/1 E5/2 ./1
'''),
    'luces-del-cerro': (4, 232, 'pasacalle', '''
G  | D5/.5 G5/.5 B5/1 G5/.5 F#5/.5 D5/1
D7 | E5/.5 F#5/.5 A5/1 F#5/1 D5/1
Em | E5/.5 G5/.5 B5/1 E6/1 D6/1
C  | C6/1 G5/.5 A5/.5 E5/1 ./1
G  | D5/1 G5/.5 A5/.5 B5/.5 A5/.5 G5/1
Am | E5/.5 A5/.5 C6/1 B5/.5 A5/.5 E5/1
D7 | F#5/.5 A5/.5 D6/1 C6/1 A5/1
G  | G5/1 B5/.5 A5/.5 G5/1 ./1
Em | B5/1 B5/.5 D6/.5 E6/1 D6/1
C  | E6/.5 D6/.5 C6/1 G5/1 E5/1
G  | G5/.5 B5/.5 D6/1 B5/1 A5/.5 G5/.5
D7 | F#5/1 A5/1 D6/1 ./1
Am | C6/.5 B5/.5 A5/1 E5/.5 G5/.5 A5/1
C  | C6/1 G5/.5 E5/.5 G5/1 F#5/.5 E5/.5
D7 | D5/.5 E5/.5 F#5/1 A5/1 C6/1
G  | B5/.5 A5/.5 G5/2 ./1
'''),
    'rio-encendido': (6, 231, 'bomba', '''
Cm | ./1 G5/1 Eb5/1 G5/2 F5/1
Bb | D5/1 F5/2 Bb5/1 A5/1 F5/1
Ab | Eb5/1 Ab5/1 C6/1 Bb5/2 G5/1
G7 | F5/1 D5/1 B4/1 D5/1 G5/1 ./1
Cm | C5/1 Eb5/1 G5/2 Bb5/1 G5/1
Fm | F5/1 Ab5/1 C6/1 Ab5/1 F5/2
Ab | ./1 Eb5/1 Ab5/1 Bb5/2 Ab5/1
G7 | G5/1 F5/1 D5/1 B4/2 ./1
Eb | G5/1 Bb5/1 G5/2 F5/1 Eb5/1
Bb | D5/1 F5/1 D5/1 F5/1 Bb5/2
Cm | C6/1 Bb5/1 G5/1 C5/1 Eb5/2
Fm | Ab5/1 F5/1 C5/2 C6/1 Ab5/1
Ab | Eb5/1 G5/1 Ab5/1 C6/1 Bb5/2
Fm | F5/1 C6/1 Ab5/1 F5/2 D5/1
G7 | D5/1 F5/1 G5/1 B5/1 F5/1 D5/1
Cm | Eb5/1 G5/1 C5/3 ./1
'''),
    'marea-pixel': (6, 252, 'marimba', '''
F  | C5/1 F5/1 A5/1 G5/2 F5/1
Dm | A4/1 D5/1 F5/1 A5/1 C6/1 A5/1
Bb | Bb5/1 A5/1 F5/1 D5/2 F5/1
C7 | G5/1 E5/1 C5/1 E5/1 Bb5/1 G5/1
F  | A5/1 C6/1 A5/1 F5/1 G5/1 A5/1
Am | E5/1 A5/1 C6/1 B5/1 A5/1 E5/1
Bb | F5/1 Bb5/1 D6/1 C6/2 F5/1
C7 | G5/1 Bb5/1 G5/1 E5/2 ./1
Dm | D6/1 A5/1 C6/1 E6/1 D6/1 A5/1
Am | C6/1 A5/1 E5/1 G5/1 E5/2
Bb | Bb5/1 D6/1 C6/1 Bb5/1 F5/1 D5/1
F  | C5/1 F5/1 A5/1 C6/2 G5/1
Gm | Bb5/1 A5/1 G5/1 F5/1 D5/1 G5/1
Dm | F5/1 A5/1 D6/1 A5/1 F5/2
C7 | E5/1 G5/1 Bb5/1 G5/1 E5/1 C5/1
F  | F5/1 A5/1 C6/1 F5/2 ./1
'''),
}
