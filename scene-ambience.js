'use strict';

const sceneAmbience = (() => {
  // Coordinates refer to the source artwork on a 1000 × 1000 grid. They
  // follow the same crop and camera as the scenery, even when the floor splits it.
  const profiles = new Map();
  // The original exterior train art is shared, while each station has a clean track behind it.
  const metroExterior = new Image();
  metroExterior.src = 'assets/quito-estacion.webp';
  function register(files, effects) {
    const plants = effects.plants ?? effects.leaves?.map(([x,y,w,h])=>[x,y,w,Math.round(h*.62),'tree']);
    const profile = { ...effects, wind:[...(effects.cloth ?? []),...(plants ?? [])] };
    for (const file of files.split(' ')) profiles.set(file, profile);
  }
  const warm = '#ffbb64';
  const gold = '#ffe09a';
  const blue = '#79d9f5';
  const silver = '#c6e5f4';
  const green = '#bcd477';
  const petal = '#f4adcd';
  const smoke = '#917698';
  const palaceFlag = [
    [555,34],[565,39],[575,43],[585,49],[594,56],[601,71],[610,75],[619,80],[624,88],[626,99],
    [638,108],[636,126],[633,139],[634,167],[637,185],[636,197],[630,191],[621,181],[613,177],
    [603,176],[594,160],[582,153],[574,150],[567,146],[555,148],
  ];
  const patioFlag = [
    [506,9],[515,9],[524,11],[534,19],[543,24],[552,28],[557,33],[562,47],[568,48],[577,55],
    [581,68],[579,132],[572,125],[562,123],[554,109],[542,105],[532,96],[522,92],[507,92],
  ];
  const rondaBougainvillea = [
    [347,210],[372,169],[400,178],[427,198],[453,215],[456,283],[519,277],[538,196],[555,177],
    [582,192],[590,236],[637,240],[657,266],[649,321],[634,338],[650,372],[674,413],
    [672,471],[649,454],[618,405],[584,385],[564,400],[568,470],[552,485],[523,426],
    [484,414],[443,440],[410,478],[413,619],[394,654],[359,661],[340,629],[340,492],
    [366,454],[374,411],[378,345],[355,314],
  ];
  function boundedCloth(outline,draped=false,type='flag') {
    const xs = outline.map(([x])=>x);
    const ys = outline.map(([,y])=>y);
    const x = Math.min(...xs);
    const y = Math.min(...ys);
    return [x,y,Math.max(...xs)-x,Math.max(...ys)-y,type,outline,draped?'draped':'bounded'];
  }
  const assemblyPlazaFlagDay = boundedCloth([[92,222],[100,242],[111,261],[123,283],[128,318],
    [143,363],[138,383],[135,420],[137,453],[132,446],[124,426],[116,419],[110,399],[102,388],[92,372]]);
  const assemblyPlazaFlagNight = boundedCloth([[92,216],[101,239],[111,258],[123,276],[130,311],
    [144,353],[139,375],[135,407],[137,450],[132,443],[123,423],[116,417],[109,394],[101,382],[92,364]]);
  const assemblyBalconyFlags = [
    [373,562,385,591,379,609],[390,561,401,591,396,606],[406,565,419,599,414,616],
    [423,557,436,592,432,613],[441,563,452,590,448,606],[457,558,469,589,464,605],
    [475,562,487,589,481,605],[494,560,506,590,500,611],[512,557,524,590,518,605],
    [528,559,542,592,536,618],[546,562,561,594,555,617],[564,563,576,592,571,611],
    [581,560,593,589,588,607],[597,560,610,591,605,614],[614,560,626,589,621,605],
    [631,562,643,591,638,606],
  ].map(([mast,top,tip,edge,hem,bottom])=>boundedCloth([
    [mast,top],[tip,edge],[hem+1,bottom-4],[hem-1,bottom],[mast-1,edge+5],
  ]));
  const assemblyGalleryFlag = boundedCloth([[322,390],[325,396],[331,439],[336,477],[338,510],
    [339,544],[340,573],[334,593],[323,621],[315,602],[308,576],[301,552],[302,528],[307,487],[315,434]],true);
  const assemblyMejiaFlag = boundedCloth([[840,419],[843,423],[846,449],[852,485],[860,515],
    [862,543],[859,557],[851,575],[846,591],[837,574],[829,553],[823,533],[825,499],[832,462]],true);
  // Both lighting variants use the same drapery. Keep the contour inside the
  // cloth so the carved trim and the scenery through the glass stay fixed.
  const gabineteCurtains = [
    [[259,139],[422,139],[426,169],[426,333],[424,439],[422,513],[421,542],
      [423,608],[425,694],[425,801],[417,807],[403,806],[397,800],[399,742],
      [402,665],[404,599],[405,549],[402,511],[397,475],[387,413],[381,351],
      [375,272],[360,268],[343,275],[331,272],[315,265],[309,340],[301,403],
      [293,463],[285,514],[280,544],[281,590],[285,663],[288,732],[288,796],
      [281,804],[264,808],[256,800],[257,728],[260,635],[261,564],[260,508],
      [258,426],[257,346],[257,228]],
    [[763,140],[933,140],[938,169],[941,317],[941,429],[938,510],[936,547],
      [938,615],[941,718],[941,801],[933,808],[919,807],[908,800],[910,739],
      [913,661],[915,603],[915,556],[912,518],[908,486],[899,435],[892,375],
      [885,313],[882,264],[867,262],[850,274],[836,274],[824,265],[818,339],
      [810,404],[801,463],[792,513],[788,546],[790,592],[794,665],[797,742],
      [796,796],[789,804],[771,808],[760,800],[761,731],[766,635],[773,568],
      [771,517],[768,442],[764,349],[759,226]],
  ].map(outline=>boundedCloth(outline,true,'curtain'));

  register('title-plaza', {
    sky:[260,60,620,340], lights:[[54,373,48,934],[948,381,49,935]],
    leaves:[[0,42,183,600,petal],[876,181,124,665,petal]], mist:[[240,680,600,79,'#9291d5']],
    plants:[[0,0,197,277,'flower',null,'violet'],[879,154,121,212,'flower',null,'violet']],
  });
  register('panorama-0', {
    sky:[310,10,470,110],
    cloth:[[519,10,34,208,'flag',[[519,12],[528,28],[536,48],[544,65],[549,84],[550,121],
      [549,216],[542,200],[537,189],[529,177],[521,170],[519,163]]]],
    plants:[[2,10,146,284,'tree'],[845,21,141,325,'tree'],
      [75,456,72,274,'flower',null,'violet'],[797,451,82,287,'flower',null,'violet']],
    lights:[[160,424,24,962],[274,710,22,958],[472,738,32,966],[622,728,28,967],[924,484,28,966]],
    leaves:[[6,145,124,670,petal],[808,355,83,430,petal]],
  });
  register('panorama-1', {
    sky:[335,25,625,128], mist:[[430,383,400,104,'#a6b9e8']],
    lights:[[115,673,26],[149,570,22],[624,723,19],[788,783,21],[906,802,18]],
    leaves:[[3,320,145,520,green],[778,638,159,290,green]],
  });
  register('panorama-2', {
    sky:[46,18,855,54], cloth:[[354,460,20,100,'flag'],[651,459,20,106,'flag'],[715,481,20,96,'flag']],
    lights:[[112,560,24],[206,513,28],[355,566,21],[656,555,24],[840,558,27]],
    leaves:[[2,295,131,530,green],[848,295,146,544,green]],
  });
  register('panorama-3', {
    lights:[[62,411,35,905],[170,505,31,910],[600,154,28],[607,384,28]],
    water:[[[752,680],[1000,674],[1000,867],[769,867]]],
    leaves:[[88,61,92,612,petal],[432,409,126,359,green]],
    plants:[[5,104,41,462,'flower'],[82,58,85,298,'tree'],[421,408,144,268,'tree']],
  });
  register('panorama-4', {
    water:[[[98,714],[157,698],[188,761],[282,798],[454,825],[409,941],[238,916],[132,846]]],
    leaves:[[3,56,95,684,petal],[659,45,144,642,green]],
    plants:[[0,4,100,336,'flower',null,'violet'],[5,555,89,344,'flower',null,'violet'],
      [542,547,95,249,'flower'],[667,30,136,561,'tree']],
    lights:[[185,601,24],[480,541,24],[732,545,24]],
  });
  register('panorama-5', {
    water:[[[120,760],[188,663],[301,627],[454,650],[532,713],[563,776],[497,837],[377,825],[274,875],[204,886]]],
    mist:[[94,526,375,83,'#c2adcf'],[614,408,318,104,'#d7bad5']],
    leaves:[[24,719,154,208,'#dcb779'],[724,732,165,201,'#e7c080']],
    plants:[[24,719,143,151,'tree',null,'dry'],[728,746,150,158,'tree',null,'dry']],
  });
  register('panorama-6', {
    falls:[[244,13,51,644],[632,465,34,235],[690,575,44,152]],
    water:[[[188,694],[303,695],[456,722],[722,616],[794,634],[743,710],[529,809],[255,813]]],
    mist:[[129,619,265,150,silver],[464,687,211,62,blue]],
    leaves:[[4,74,122,664,green],[769,68,179,683,green]],
    plants:[[4,60,120,457,'tree',null,'tropical'],[769,80,191,431,'tree',null,'tropical']],
  });
  register('panorama-7', {
    water:[[[10,439],[98,443],[233,435],[392,445],[483,474],[502,519],[463,574],[394,602],[329,671],[254,688],[92,670],[37,633]]],
    surf:[[87,620,105,47,-.4],[293,611,110,72,-.68],[426,507,63,52,.36]],
    leaves:[[631,54,262,679,green]],
    plants:[[0,1,91,327,'tree',null,'tropical'],[221,79,128,274,'tree',null,'tropical'],
      [620,288,180,276,'tree',null,'tropical'],[768,38,161,323,'tree',null,'tropical']],
  });
  register('scene-8', {
    lights:[[56,185,24],[128,650,31,946],[252,680,35,967],[395,680,31,957],[537,682,31,966],[675,699,31,961],[800,366,27,966],[924,176,24]],
    water:[[[733,286],[906,266],[997,289],[997,464],[880,459],[831,397],[770,417]]],
    beacons:[[871,63],[515,163]],
  });
  register('scene-9', {
    lights:[[48,253,27,850],[76,561,24,964],[561,94,25],[901,434,26,961],[949,589,29,965]],
    water:[[[188,686],[284,637],[638,666],[823,646],[755,762],[265,762]]],
    beacons:[[58,24],[938,24],[875,636]], rain:[188,192,616,573],
    mist:[[360,535,430,77,'#9986ba']],
  });

  register('duel-carondelet', {
    sky:[216,7,306,103],
    cloth:[[555,30,86,173,'flag',palaceFlag]],
    lights:[[59,551,26,891],[258,460,22],[378,477,23],[579,482,23],[690,480,25],[812,483,24],[976,576,24,903]],
    leaves:[[150,126,53,416,green],[900,140,100,389,green]],
    plants:[[144,92,98,190,'tree'],[78,222,67,122,'tree'],[952,65,48,225,'tree'],
      [174,527,46,55,'flower'],[335,524,43,53,'flower'],[601,525,44,50,'flower'],
      [0,826,89,103,'flower'],[908,855,92,76,'flower']],
  });
  register('quito-luz-plaza-dia', {
    ...profiles.get('duel-carondelet'),
    cloth:[[555,32,86,173,'flag',palaceFlag.map(([x,y])=>[x,y+3])]],
  });
  register('historia-carondelet', {
    ...profiles.get('duel-carondelet'),
    fire:[[316,324,14,65],[803,350,13,57],[197,734,16,68,923],[277,724,22,104,907],[452,735,29,113,910],[548,734,17,96,912],[692,730,21,108,909],[811,738,18,69,922]],
    smoke:[[319,268,241,47],[802,289,203,43]],
  });
  register('historia-salon-amarillo', {
    lights:[[262,148,49,864],[742,151,47,869],[397,473,34,930],[609,482,34,935]],
    fire:[[49,687,35,153,918],[100,664,13,76,908],[925,648,23,121,924],[964,716,19,104,926]],
    smoke:[[46,602,222,25],[937,553,193,26]],
  });
  register('duel-banquetes', {
    cloth:[[40,225,135,454,'curtain'],[367,227,154,452,'curtain'],[646,226,140,447,'curtain']],
    lights:[[470,174,55,874],[237,409,22,921],[602,405,26,900],[820,425,24,934]],
  });
  register('duel-salon-amarillo quito-luz-salon-noche', {
    lights:[[139,76,44,927],[496,91,57,922],[850,70,32,914],[415,473,25,962],[747,455,25,958]],
  });
  register('historia-pleno', {
    cloth:[boundedCloth([[500,112],[504,125],[511,193],[523,267],[532,338],[536,416],[536,451],
      [529,474],[523,458],[498,458],[478,422],[467,380],[470,341],[480,270],[488,216],[495,159]],true)],
    lights:[[126,28,35,887],[318,110,28,963],[625,112,30,962],[857,26,42,895]],
    beacons:[[288,522],[525,525],[611,510]],
  });
  register('historia-galeria quito-asamblea-transito-dia', {
    lights:[[42,367,25,931],[287,372,22,880],[445,329,20,925],[569,338,21,971],[768,328,20,920],[971,370,23,939]],
    cloth:[assemblyGalleryFlag],
    plants:[[395,534,88,45,'tree'],[764,531,85,52,'tree']],
  });
  register('historia-mejia quito-asamblea-mejia-dia quito-asamblea-mejia-noche', {
    lights:[[137,44,47,851],[311,113,41,910],[432,56,38,894],[569,45,45,910],[776,50,46,930],[925,59,33,935]],
    cloth:[assemblyMejiaFlag],
  });
  register('historia-ronda quito-ronda-dia', {
    sky:[541,18,255,370], leaves:[[99,219,157,370,petal],[801,228,167,400,petal]],
    plants:[[59,185,88,96,'flower'],[227,210,70,93,'flower'],[368,246,63,91,'flower'],
      [446,275,63,86,'flower'],[396,612,81,80,'flower'],[816,251,69,104,'flower'],[920,205,74,108,'flower']],
    lights:[[54,402,42,921],[348,423,40,926],[580,578,24,898],[815,485,46,916]],
  });
  register('historia-garcia-moreno quito-luz-garcia-dia', {
    sky:[26,15,270,234],
    cloth:[[73,577,26,154,'banner'],[242,630,15,98,'banner'],[465,331,37,264,'banner'],[947,331,38,265,'banner']],
    plants:[[13,451,53,48,'flower',null,'warm'],[114,507,43,46,'flower',null,'warm'],
      [229,569,36,41,'flower',null,'warm'],[307,616,13,28,'flower',null,'warm']],
    lights:[[27,510,34,893],[520,530,21],[726,464,23]], mist:[[12,296,268,73,'#aca8da']],
  });
  register('quito-oficina quito-luz-office-noche', {
    cloth:[boundedCloth([[895,253],[899,278],[906,332],[913,382],[922,436],[927,486],[931,537],
      [933,591],[934,611],[920,637],[903,670],[899,668],[885,632],[875,604],[864,573],
      [856,544],[857,515],[860,473],[865,429],[871,392],[879,350],[887,302]],true)],
    lights:[[212,284,40,859],[434,478,37,914],[950,277,37,891]],
    dust:[302,286,498,522],
    plants:[[165,402,81,117,'tree'],[945,431,55,80,'flower',null,'cream']],
  });
  register('quito-gabinete quito-luz-gabinete-noche', {
    cloth:gabineteCurtains, lights:[[461,412,29,877],[698,423,27,928],[964,418,26,936]],
    dust:[340,315,479,475],
  });
  register('quito-patio quito-luz-patio-dia', {
    cloth:[[506,6,77,130,'flag',patioFlag]],
    lights:[[268,381,22],[505,382,27,941],[726,383,21],[948,639,24,928]],
    falls:[[504,624,17,87]], water:[[[447,772],[550,772],[564,818],[433,818]]],
    leaves:[[26,639,112,212,petal],[844,620,120,222,petal]], sky:[370,0,448,130],
    plants:[[37,684,107,158,'flower'],[853,679,112,161,'flower'],[287,659,64,126,'tree'],[655,657,65,131,'tree']],
  });
  register('quito-sanfrancisco quito-san-francisco-dia', {
    sky:[22,15,381,268], lights:[[56,609,26,897],[273,607,25,905],[481,599,25,909],[794,597,21,888],[974,655,21,926]],
    leaves:[[178,699,125,148,petal],[746,681,126,150,petal]],
    plants:[[26,717,75,94,'flower'],[334,731,88,86,'flower'],[744,728,88,79,'flower'],[856,715,86,82,'flower']],
  });
  register('quito-cuenca quito-luz-cuenca-dia quito-luz-cuenca-noche', {
    cloth:[[418,405,236,102,'awning']], lights:[[123,213,23],[335,569,48,933],[741,582,44,930],[940,575,25]],
    leaves:[[50,256,127,233,green],[734,652,61,134,green]],
    plants:[[18,177,56,62,'flower',null,'warm'],[153,176,62,65,'flower',null,'warm'],
      [21,210,43,42,'tree'],[158,214,50,38,'tree']],
  });
  register('quito-alabado-dia quito-alabado-noche', {
    leaves:[[190,467,118,330,green],[772,517,113,292,green]], lights:[[214,434,24],[420,586,24,929],[580,585,24,920],[731,580,23,923],[981,593,22]],
    plants:[[170,405,153,249,'tree'],[749,464,151,204,'tree'],[214,699,119,127,'flower'],[778,707,105,111,'flower']],
  });
  register('quito-santa-clara-dia quito-santa-clara-noche', {
    sky:[104,27,472,183], lights:[[239,531,25,943],[843,530,28,937]],
    leaves:[[100,705,95,146,petal],[723,716,114,153,petal]],
    plants:[[80,676,79,98,'flower'],[322,676,80,99,'flower'],[700,688,94,91,'flower'],[863,676,61,99,'flower']],
  });
  register('quito-bulevar-dia quito-bulevar-noche', {
    sky:[42,6,605,148], lights:[[375,540,28,919],[743,544,21,916],[948,580,22,928]],
    leaves:[[230,370,96,137,petal],[628,633,91,171,green]],
    plants:[[94,431,70,65,'flower'],[211,446,71,68,'flower'],[635,461,179,101,'flower'],[486,744,80,66,'flower']],
  });
  register('quito-pasaje-24', {
    lights:[[209,177,62,949],[511,183,60,949],[811,181,60,949],[141,471,28,948],[390,467,28,954],[639,470,26,951],[889,464,25,944]], dust:[202,323,637,475],
  });
  register('quito-santo-domingo quito-luz-santo-dia', {
    sky:[290,12,604,255], lights:[[333,620,30,867],[451,620,30,874],[579,622,30,877],[697,623,30,880],[817,620,28,872],[917,622,26,883]],
    plants:[[310,472,44,73,'flower',null,'warm'],[432,475,49,73,'flower',null,'warm'],
      [548,477,47,68,'flower',null,'warm'],[671,479,48,69,'flower',null,'warm'],
      [790,477,49,70,'flower',null,'warm'],[908,478,46,69,'flower',null,'warm']],
  });
  register('quito-pasaje-ronda quito-luz-pasaje-dia', {
    sky:[485,4,482,122], lights:[[423,568,34,944],[639,572,37,953],[122,222,22]],
    leaves:[[374,246,287,450,petal],[73,260,135,274,petal]],
    plants:[
      [39,238,75,62,'flower'],[144,245,58,60,'flower'],[248,248,70,68,'flower'],[340,270,34,48,'flower'],
      [336,167,111,497,'flower',rondaBougainvillea],[447,179,113,310,'flower',rondaBougainvillea],
      [560,183,120,294,'flower',rondaBougainvillea],
      [679,306,59,59,'flower'],[751,315,61,64,'flower'],[856,320,68,70,'flower'],[929,326,56,66,'flower'],
    ],
  });
  register('quito-cafe quito-luz-cafe-dia quito-luz-cafe-noche', {
    lights:[[419,201,29],[662,205,31],[894,200,29],[622,432,34,913]],
    steam:[[629,487,49],[818,517,34]], leaves:[[27,63,158,451,petal],[678,185,139,360,green]],
    plants:[[0,0,270,411,'flower',[[0,0],[216,0],[237,59],[272,160],[270,267],[251,273],
      [215,185],[184,111],[122,125],[117,193],[72,185],[84,104],[44,150],[20,299],[19,411],[0,411]]],
      [312,532,43,54,'flower',null,'cream'],[832,399,58,104,'flower',null,'cream'],
      [339,168,113,325,'tree'],[745,172,120,238,'tree'],[909,76,91,186,'tree']],
  });
  register('quito-mercado quito-luz-mercado-noche', {
    cloth:[[211,406,207,125,'awning'],[450,399,255,137,'awning'],[739,403,242,129,'awning']],
    lights:[[192,234,29,910],[583,235,33,946],[921,234,31,935]], dust:[256,386,628,395],
    plants:[[755,581,234,161,'flower',null,'violet'],[275,331,112,72,'flower'],[765,333,117,81,'flower']],
  });
  register('quito-taller quito-luz-taller-noche', {
    cloth:[[755,371,30,213,'bag'],[843,372,31,215,'bag'],[935,372,31,216,'bag']],
    lights:[[352,146,42,916],[607,149,44,922],[900,150,42,916]], dust:[231,309,743,397],
  });
  register('quito-espejo quito-luz-espejo-dia quito-luz-espejo-noche', {
    sky:[357,5,624,152], lights:[[508,408,37,912],[266,591,31,930],[777,590,33,921],[917,591,26,932]],
    leaves:[[81,278,212,302,petal],[729,385,180,208,petal]],
    plants:[[35,269,119,111,'flower'],[264,267,84,104,'flower'],[737,349,81,69,'flower'],[887,350,75,73,'flower']],
  });
  register('quito-teatro quito-luz-teatro-dia quito-luz-teatro-noche', {
    sky:[15,4,943,130], lights:[[298,469,47,940],[408,435,49,961],[498,443,50,926],[598,444,46,946],[702,467,47,959]],
  });
  register('quito-san-blas quito-luz-sanblas-dia quito-luz-sanblas-noche', {
    sky:[0,4,962,120], lights:[[203,496,26,922],[482,551,29,901],[624,626,48,912],[786,559,28,933]],
    leaves:[[66,489,136,263,petal]],
    plants:[[35,360,65,163,'flower'],[81,548,134,156,'flower'],
      [457,670,73,88,'flower'],[758,670,79,88,'flower'],[945,672,55,83,'flower']],
  });
  register('quito-basilica-dia quito-basilica-noche', {
    sky:[16,17,324,328], lights:[[224,690,27,927],[466,679,25,951],[596,694,27,950],[861,682,23,929]],
    leaves:[[58,810,124,127,petal],[855,812,125,131,petal]],
    plants:[[12,811,131,65,'flower'],[846,812,151,71,'flower']],
  });
  register('quito-panaderia quito-luz-panaderia-noche', {
    lights:[[401,163,40,905],[848,163,36,897]], fire:[[713,452,33,47]], steam:[[414,575,32],[823,566,33]],
    plants:[[246,195,119,203,'flower'],[259,236,95,119,'tree']],
  });
  register('quito-artesania quito-luz-artesania-noche', {
    lights:[[288,174,33,928],[584,171,34,946],[897,172,39,958]],
    cloth:[[448,348,148,233,'hanging'],[628,293,46,302,'hanging']], dust:[267,320,618,463],
  });
  register('quito-alameda quito-luz-alameda-dia quito-luz-alameda-noche', {
    leaves:[[6,73,201,687,green],[403,219,139,490,green],[779,287,216,465,petal]],
    lights:[[65,391,36,928],[402,504,30,938],[746,557,31,887],[934,505,36,931]],
    plants:[[5,62,205,414,'tree'],[400,205,151,456,'tree'],[806,286,171,272,'flower',null,'violet'],
      [273,718,260,82,'flower'],[876,722,116,68,'flower']],
  });
  register('quito-magdalena-dia quito-magdalena-noche', {
    sky:[176,14,660,143], lights:[[345,482,26,907],[654,491,30,912],[913,509,28,931]],
    leaves:[[7,283,224,443,green],[501,362,134,326,green],[762,454,145,244,green]],
    plants:[[5,250,237,445,'tree'],[507,371,150,299,'tree'],[806,450,123,216,'tree'],
      [7,706,163,103,'flower'],[537,697,140,92,'flower'],[799,697,143,87,'flower']],
  });
  register('quito-magdalena-plaza-dia quito-magdalena-plaza-noche', {
    sky:[14,26,370,252], lights:[[201,467,29,917],[515,506,25,906],[880,470,27,917]],
    leaves:[[191,290,197,432,green],[728,314,212,417,green]],
    plants:[[184,299,192,363,'tree'],[724,320,218,328,'tree'],[168,703,238,108,'flower'],[722,701,223,102,'flower']],
  });
  register('quito-observatorio quito-luz-observatorio-dia', {
    sky:[532,6,100,263], lights:[[212,474,25,911],[389,523,26,936],[569,574,39,939],[722,508,26,923],[889,511,28,930]],
    dust:[359,321,358,443], beacons:[[702,276]],
  });
  register('quito-ejido quito-luz-ejido-noche', {
    leaves:[[23,65,209,664,petal],[560,159,192,518,green]], lights:[[107,621,30,913],[479,616,23,928],[925,577,30,940]],
    plants:[[0,81,232,347,'tree'],[518,105,219,469,'tree'],[112,332,156,177,'flower',null,'violet'],
      [12,714,300,110,'flower'],[666,727,278,99,'flower']],
  });
  register('quito-artistas quito-luz-artistas-noche', {
    leaves:[[150,13,171,639,green],[814,53,151,592,petal]],
    lights:[[190,382,30,891],[370,559,27,900],[581,547,29,948],[810,552,28,922]],
    plants:[[84,19,338,363,'tree'],[796,102,204,238,'flower',null,'violet'],[0,467,99,186,'flower']],
  });
  register('quito-asamblea-arbolito-dia quito-asamblea-arbolito-noche', {
    leaves:[[36,36,265,566,green],[686,60,124,565,green],[857,162,141,557,petal]],
    lights:[[141,444,34,943],[270,622,24],[655,488,21,911],[870,690,23,932]],
    plants:[[7,15,278,394,'tree'],[655,87,151,393,'tree'],[855,14,145,327,'flower',null,'violet'],
      [7,652,158,141,'flower'],[532,619,429,151,'flower']],
  });
  register('quito-asamblea-plaza-dia', {
    sky:[173,4,711,140], cloth:[assemblyPlazaFlagDay,...assemblyBalconyFlags],
    lights:[[160,746,35,928],[407,719,24,913],[523,720,28,908],[751,759,26,925],[857,746,32,918]],
    leaves:[[7,46,118,347,green],[874,41,125,576,petal]],
    plants:[[0,0,274,209,'tree'],[898,66,102,303,'flower',null,'violet'],
      [0,739,177,73,'flower'],[811,718,189,102,'flower']],
  });
  register('quito-asamblea-plaza-noche', {
    ...profiles.get('quito-asamblea-plaza-dia'),cloth:[assemblyPlazaFlagNight,...assemblyBalconyFlags],
  });
  register('quito-asamblea-vestibulo', {
    lights:[[37,469,24,899],[335,455,26,931],[520,417,27,934],[680,471,28,931],[974,463,26,919]],
    cloth:[boundedCloth([[377,466],[381,470],[388,520],[392,545],[394,582],[393,617],
      [386,640],[377,655],[367,628],[360,613],[362,579],[368,536],[374,497]],true)],
    dust:[208,357,533,429],
    plants:[[397,558,56,62,'tree'],[582,558,57,62,'tree'],[54,606,27,41,'tree'],[739,613,29,39,'tree'],[979,587,21,73,'tree']],
  });
  register('quito-asamblea-archivo', {
    lights:[[58,474,24,937],[249,470,28,929],[422,659,37,952],[562,650,38,914],[662,656,38,920],[945,469,27,919]],
    dust:[273,306,554,458],
    plants:[[100,581,38,62,'tree',null,'lamplight'],[168,582,25,52,'tree',null,'lamplight']],
  });
  register('quito-carolina quito-luz-carolina-noche', {
    water:[[[269,632],[739,622],[956,651],[962,709],[279,749],[171,731]]],
    leaves:[[12,22,188,648,green],[866,21,132,647,petal]],
    plants:[[6,5,304,235,'tree'],[807,8,193,241,'tree'],[205,376,143,235,'tree'],
      [319,379,168,215,'tree'],[240,631,121,100,'flower'],[689,663,174,84,'flower']],
    lights:[[144,610,37,911],[441,636,22,910],[688,638,24,930],[913,641,30,928]],
  });
  register('quito-jardin quito-luz-jardin-noche', {
    leaves:[[164,259,247,476,green],[423,268,178,434,petal],[690,280,257,463,green]],
    dust:[266,233,592,492], lights:[[351,288,33,893],[719,258,34,932],[931,473,23]],
    plants:[[213,340,123,253,'tree'],[427,278,153,253,'tree'],[729,271,231,392,'tree'],
      [216,279,63,133,'flower'],[343,454,149,222,'flower',null,'violet'],[645,334,131,259,'flower',null,'violet'],
      [804,394,105,192,'flower'],[900,232,100,233,'flower']],
  });
  register('quito-usfq-diego quito-luz-usfq-noche', {
    sky:[25,8,648,204], beacons:[[373,529],[592,552]], leaves:[[644,477,115,273,green],[907,485,89,232,green]],
    lights:[[246,475,33,909],[481,494,31,946],[670,631,26,924],[931,463,24,922]],
  });
  register('quito-usfq-acceso quito-luz-acceso-usfq-noche', {
    sky:[80,4,631,225], leaves:[[137,403,180,346,green],[412,298,175,442,green],[732,83,251,637,green]],
    lights:[[61,348,31,920],[423,465,24,921],[878,540,22,924]],
    plants:[[137,408,131,252,'tree'],[418,115,182,512,'tree'],[707,45,244,518,'tree'],
      [138,426,120,189,'flower'],[533,477,180,103,'flower'],[241,608,529,92,'tree']],
  });
  register('quito-usfq-cuadrangulo quito-cuadrangulo-noche', {
    sky:[190,5,685,222], leaves:[[8,41,163,569,green],[420,480,204,295,green],[749,464,242,333,green]],
    plants:[[6,3,333,193,'tree'],[337,443,117,177,'tree'],[586,424,126,187,'tree'],
      [807,438,97,170,'tree'],[930,426,70,191,'tree'],[54,815,308,41,'tree'],[591,812,319,47,'tree'],
      [43,936,131,51,'flower',null,'cream'],[854,933,146,57,'flower',null,'cream']],
    lights:[[242,443,22,908],[420,507,23,922],[641,505,22,944],[907,477,25,933]],
  });
  register('quito-anden-magdalena', {
    station:[205,1000,765], lights:[[109,320,35,904],[359,120,48,922],[658,124,52,925],[900,121,47,918]],
    plants:[[247,333,136,145,'tree',null,'lamplight'],[332,409,52,65,'flower']],
  });
  register('quito-anden-sanfrancisco', {
    station:[218,843,791], lights:[[109,363,36,909],[375,143,42,902],[656,133,46,923],[947,354,35,935]],
  });
  register('quito-anden-alameda', {
    station:[198,1000,777], lights:[[116,739,34,891],[224,150,50,913],[604,143,53,921],[965,140,48,919]],
  });
  register('quito-anden-ejido', {
    station:[230,1000,802], lights:[[110,763,30,918],[420,160,45,936],[650,230,50,943,'#dda3ff'],[963,160,47,922]],
  });
  register('quito-anden-carolina', {
    station:[190,1000,789], lights:[[105,738,37,907],[316,101,55,917,'#aaf7aa'],[652,102,54,927,'#aaf7aa'],[798,360,35,928]],
  });
  register('quito-anden-usfq', {
    station:[253,1000,801], lights:[[126,41,37,908],[424,41,39,932],[729,41,41,939],[871,375,31,919,'#ff896e']],
    plants:[[86,291,90,182,'tree',null,'lamplight'],[166,371,61,143,'tree',null,'lamplight']],
  });
  register('quito-tren', {
    railcar:true, lights:[[162,103,47,954,blue],[499,101,55,949,blue],[845,103,49,952,blue]],
  });

  const unit = 1000;
  const fraction = value => value-Math.floor(value);
  const bound = value => Math.max(0,Math.min(1,value));
  const visibleTone = (time,seed) => .5+.28*Math.sin(time*1.8+seed)+.19*Math.sin(time*3.3+seed*.61);

  function px(ctx,x,y,w,h,color) {
    ctx.fillStyle = color;
    ctx.fillRect(Math.round(x),Math.round(y),Math.max(1,Math.round(w)),Math.max(1,Math.round(h)));
  }

  function polygon(ctx,points) {
    ctx.beginPath();
    for (const [i,[x,y]] of points.entries()) {
      if (i===0) ctx.moveTo(x,y);
      else ctx.lineTo(x,y);
    }
    ctx.closePath();
  }

  function source(ctx,img,x,y,w,h,dx=x,dy=y,dw=w,dh=h) {
    const sx = img.naturalWidth/unit;
    const sy = img.naturalHeight/unit;
    ctx.drawImage(img,x*sx,y*sy,w*sx,h*sy,dx,dy,dw,dh);
  }

  function glow(ctx,x,y,r,alpha,color,base) {
    ctx.globalCompositeOperation = 'screen';
    for (let ring=3;ring>0;ring--) {
      const w = r*ring*.39;
      const h = w*1.2;
      ctx.globalAlpha = base*alpha*(ring===1?1.7:ring===2?.86:.40);
      px(ctx,x-w*.72,y-h,w*1.44,h*2,color);
      px(ctx,x-w,y-h*.58,w*.28,h*1.16,color);
      px(ctx,x+w*.72,y-h*.58,w*.28,h*1.16,color);
    }
    ctx.globalCompositeOperation = 'source-over';
  }

  function reflection(ctx,x,y,r,time,color,base) {
    for (let i=0;i<9;i++) {
      const d = fraction(i*.139+time*.27+x*.041);
      const sway = Math.sin(i*4.6+time*2.1)*r*.39;
      const span = (r*.23+d*r*.49)*(.45+.55*visibleTone(time+d,x+i));
      ctx.globalAlpha = base*(1-d)*(.07+.12*visibleTone(time,x+i));
      px(ctx,x+sway-span,y-22+d*66,span*2,2+i%2,color);
    }
  }

  function drawLights(ctx,points,time,base,night,plane) {
    for (const [x,y,r,reflect,color=warm] of points) {
      const warmth = (.026+visibleTone(time,x)*.064)*(night===false && color===warm?.46:1);
      if (plane!=='floor') glow(ctx,x,y,r,warmth,color,base);
      if (reflect && plane!=='back') reflection(ctx,x,reflect,r,time,color,base*(night===false?.55:1));
    }
  }

  function drawWater(ctx,regions,time,base) {
    for (const points of regions) {
      const xs = points.map(point=>point[0]);
      const ys = points.map(point=>point[1]);
      const left = Math.min(...xs), top = Math.min(...ys);
      const w = Math.max(...xs)-left, h = Math.max(...ys)-top;
      ctx.save();
      polygon(ctx,points);
      ctx.clip();
      for (let i=0;i<28;i++) {
        const slide = fraction(i*.381966+time*(.115+i%3*.032));
        const depth = fraction(i*.2236);
        const y = top+depth*h+Math.sin(time*1.29+i)*3;
        const x = left+slide*w;
        const width = (4+(i%5)*3)*(1+depth*.65);
        ctx.globalAlpha = base*Math.sin(slide*Math.PI)*(.16+i%5*.085);
        px(ctx,x,y,width,i%4===0?4:2,i%4===0?'#e3fafb':'#8cdef3');
        if (i%3===0) px(ctx,x+width+4,y+4,width*.45,2,'#75cad9');
      }
      ctx.restore();
    }
  }

  function drawSurface(ctx,waves,time,base) {
    for (const [x,y,w,depth,slope] of waves) {
      for (let breakIndex=0;breakIndex<3;breakIndex++) {
        const travel = fraction(time*.56+breakIndex*.333);
        for (let crest=0;crest<13;crest++) {
          const step = crest/13;
          const drift = Math.round(w*step);
          const foam = (1-step)*depth*travel;
          const roll = Math.round(Math.sin(step*15+time*4)*5);
          ctx.globalAlpha = base*Math.sin(travel*Math.PI)*(.32+crest%5*.088);
          px(ctx,x+drift,y+drift*slope+foam+roll,w/22,crest%3===0?5:3,silver);
        }
      }
    }
  }

  function drawFalls(ctx,falls,time,base) {
    for (const [x,y,w,h] of falls) {
      for (let i=0;i<18;i++) {
        const slide = fraction(i*.731+time*(.72+i%4*.21));
        const sway = Math.sin(slide*5+i)*w*.18;
        ctx.globalAlpha = base*Math.sin(Math.PI*slide)*(.22+i%5*.13);
        px(ctx,x+fraction(i*.3819)*w+sway,y+slide*h,2+i%4,8+(i%7)*5,i%3===0?'#ecfbff':blue);
      }
    }
  }

  function drawAir(ctx,volumes,time,base) {
    for (const [x,y,w,h,color] of volumes) {
      for (let i=0;i<6;i++) {
        const life = fraction(i*.277+time*(.14+i%3*.018)+x*.002);
        const left = x+life*w*.86;
        const top = y+Math.sin(i*3.1+time*.42)*h*.28+i*h*.08;
        const span = Math.min(w*.28,(w+x-left)*.89);
        ctx.globalAlpha = base*Math.sin(life*Math.PI)*(.10+i%3*.039);
        px(ctx,left,top,span,h*.10,color);
        px(ctx,left+span*.19,top-h*.067,span*.57,h*.07,color);
        px(ctx,left+span*.06,top+h*.10,span*.71,h*.07,color);
      }
    }
  }

  function drawLeaves(ctx,areas,time,base,night) {
    const projection = ctx.getTransform();
    for (const [x,y,w,h,color] of areas) {
      for (let i=0;i<5;i++) {
        const life = fraction(i*.291+time*(.12+(i%3)*.034)+x*.007);
        const left = x+fraction(i*.729)*w+sceneWind.windAt(time-i*.38,x)*17+life*36;
        const top = y+life*h;
        const art = color===petal ? 14+i%2 : color===green ? 12 : 13;
        ctx.globalAlpha = base;
        sceneWind.drawFlora(ctx,art,left,top,4.8+i*.48,time,x+i*8,night,
          Math.sin(Math.PI*life)*.71,projection,true);
      }
    }
  }

  function drawDust(ctx,[x,y,w,h],time,base) {
    for (let i=0;i<18;i++) {
      const a = fraction(time*.12+i*.377);
      const left = x+fraction(i*.725+a*.15)*w+Math.sin(time*1.1+i)*9;
      const top = y+fraction(i*.281)*h-a*39;
      ctx.globalAlpha = base*.35*Math.sin(Math.PI*a);
      px(ctx,left,top,i%4===0?4:2,3,i%2?gold:silver);
    }
  }

  function drawSmoke(ctx,clouds,time,base) {
    for (const [x,y,rise,width] of clouds) {
      for (let i=0;i<7;i++) {
        const life = fraction(time*.26+i*.177);
        const top = y-life*rise;
        const left = x+life*width+Math.sin(i*2.4+time)*width*.43;
        const size = width*(.38+life*.95);
        ctx.globalAlpha = base*Math.sin(life*Math.PI)*.20;
        px(ctx,left-size*.42,top-size*.44,size*.88,size*.86,'#382944');
        px(ctx,left-size*.68,top-size*.12,size*1.24,size*.61,'#594152');
        px(ctx,left-size*.14,top-size*.60,size*.60,size*.30,smoke);
      }
    }
  }

  function drawSky(ctx,[x,y,w,h],time,base,night) {
    if (night) {
      for (let i=0;i<18;i++) {
        const size = .16+visibleTone(time*.6,i)*.55;
        const left = x+fraction(i*.61803)*w;
        const top = y+fraction(i*.7734)*h;
        ctx.globalAlpha = base*size;
        px(ctx,left,top,i%4===0?4:2,3,i%3===0?gold:silver);
        if (i%4===0) px(ctx,left+1,top-2,2,7,silver);
      }
      return;
    }
    // A distant pair crosses in short passes, with a small wingbeat.
    const pass = fraction(time*.12);
    for (let bird=0;bird<2;bird++) {
      const left = x+pass*w+bird*24;
      const top = y+h*.41+Math.sin(pass*6+bird)*h*.13+bird*11;
      const wing = Math.round(Math.sin(time*16-bird*1.4)*5);
      ctx.globalAlpha = base*.61*Math.sin(pass*Math.PI);
      px(ctx,left,top,7,2,'#243952');
      px(ctx,left-3,top+wing,4,2,'#243952');
      px(ctx,left+6,top+wing,4,2,'#243952');
    }
  }

  function drawFire(ctx,fires,time,base,plane) {
    for (const [x,y,w,h,reflect] of fires) {
      if (reflect && plane!=='back') reflection(ctx,x,reflect,w*2.6,time*1.35,warm,base*1.6);
      if (plane==='floor') continue;
      glow(ctx,x,y-h*.24,w*2,.08+.13*visibleTone(time*1.7,x),'#f7894d',base);
      const flameColors = ['#ffdf90','#ffc16b','#ff9a4f','#f47847'];
      for (let tongue=0;tongue<4;tongue++) {
        const dx = x-w*.51+tongue*w*.29;
        const rise = (.33+visibleTone(time*2+tongue*.37,x)*.61)*h;
        for (let row=0;row<11;row++) {
          const progress = row/11;
          const bend = Math.sin(time*6+tongue*2+progress*5+x)*w*.34*progress;
          const span = (1-progress)**.7*w*(.29+tongue%2*.07);
          const height = rise/11+1;
          ctx.globalAlpha = base*(.48+visibleTone(time+row*.06,tongue)*.23);
          px(ctx,dx+bend-span*.55,y-row*height,span,height,flameColors[Math.floor(progress*4)]);
        }
      }
      for (let i=0;i<11;i++) {
        const t = fraction(time*(.46+i%3*.20)+i*.372);
        const drift = Math.sin(t*5+i)*w*(.26+t*.72);
        ctx.globalAlpha = base*(1-t)*.92;
        px(ctx,x+drift+t*21,y-t*h*2.3,2+i%4,3+i%2*3,i%3===0?'#ffe6a4':warm);
      }
    }
  }

  function drawBeacons(ctx,beacons,time,base) {
    for (const [x,y] of beacons) {
      const alpha = Math.max(0,Math.sin(time*2.7+x*.023));
      glow(ctx,x,y,11,alpha*.18,'#ff6564',base);
      ctx.globalAlpha = base*alpha;
      px(ctx,x-2,y-2,4,4,'#ff9f83');
    }
  }

  function drawRain(ctx,[x,y,w,h],time,base) {
    for (let i=0;i<32;i++) {
      const fall = fraction(i*.284+time*(.8+i%4*.13));
      const left = x+fraction(i*.618+.18*fall)*w;
      const top = y+fall*h;
      ctx.globalAlpha = base*(.16+i%3*.085)*Math.sin(Math.PI*fall);
      px(ctx,left,top,2,8+i%4*3,'#b9bade');
    }
  }

  function slidingDoors(ctx,img,x,y,w,h,amount,reveal) {
    if (amount<=0) return;
    ctx.save();
    ctx.beginPath();
    ctx.rect(x,y,w,h);
    ctx.clip();
    const width = w/2;
    const shift = Math.round(width*amount);
    const [view,sx,sy,sw,sh] = reveal;
    if (view?.complete && view.naturalWidth) source(ctx,view,sx,sy,sw,sh,x,y,w,h);
    else {
      px(ctx,x,y,w,h,'#17293e');
      px(ctx,x,y+h*.81,w,h*.19,'#354859');
    }
    px(ctx,x,y,w,6,'#647d8c');
    px(ctx,x,y+h-6,w,4,'#a6bdc3');
    source(ctx,img,x,y,width,h,x-shift,y);
    source(ctx,img,x+width,y,width,h,x+width+shift,y);
    ctx.restore();
  }

  function ease(value) {
    const t = bound(value);
    return t*t*(3-2*t);
  }

  function drawMetroShell(ctx,end) {
    const outline = [[234,804],[235,646],[245,568],[258,522],[270,490],[295,470],
      [419,470],[436,438],[519,438],[539,470]];
    if (end>874) outline.push([760,470],[775,438],[854,438],[874,470]);
    outline.push([end,470],[end,804]);
    ctx.save();
    polygon(ctx,outline);
    ctx.clip();
    source(ctx,metroExterior,234,420,end-234,391);
    ctx.restore();
  }

  function drawStation(ctx,time,base,railcar,track,still) {
    if (!metroExterior.complete || !metroExterior.naturalWidth) return;
    const [left,right,foot] = track;
    const trainHeight = 294;
    const top = foot-trainHeight;
    const shortPlatform = right<unit;
    const cabEnd = 565;
    const doorEnd = 681;
    const trainEnd = shortPlatform ? doorEnd+cabEnd-234 : unit;
    const scaleX = (right-left)/(trainEnd-234);
    const scaleY = trainHeight/391;
    const slide = still ? 0 : 1-ease((time-.12)/1.58);
    const open = still ? 1 : ease((time-1.62)/.49);
    ctx.save();
    ctx.beginPath();
    ctx.rect(left,top,right-left,trainHeight);
    ctx.clip();
    ctx.translate(left-234*scaleX,top-420*scaleY);
    ctx.scale(scaleX,scaleY);
    ctx.globalAlpha = base;
    ctx.save();
    ctx.translate(Math.round(slide*(trainEnd-226)),0);
    drawMetroShell(ctx,shortPlatform?doorEnd:unit);
    if (shortPlatform) {
      // A matching cab closes the train before the pedestrian arch.
      ctx.translate(doorEnd+cabEnd,0);
      ctx.scale(-1,1);
      drawMetroShell(ctx,cabEnd);
    }
    ctx.restore();
    if (!slide) slidingDoors(ctx,metroExterior,570,526,106,273,open,[railcar,735,261,191,644]);
    ctx.restore();
  }

  function drawRailcar(ctx,img,time,trip,base,platform) {
    const moving = ease(time/.55)*ease((trip-time)/.52);
    const open = .75*(1-ease(time/.42))+ease((time-trip+.48)/.45)*.83;
    ctx.globalAlpha = base;
    slidingDoors(ctx,img,405,232,191,584,open,[platform,47,280,139,558]);
    for (const [x,y,w,h] of [[102,300,240,208],[661,300,237,208]]) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(x,y,w,h);
      ctx.clip();
      for (let i=0;i<8;i++) {
        const streak = fraction(time*(1.9+i%3*.39)+i*.327);
        const left = x+w-streak*(w+42);
        const top = y+28+i%5*43;
        ctx.globalAlpha = base*moving*(i%4===0?.87:.56);
        px(ctx,left,top,21+(i%6)*6,3+i%4,i%3===0?gold:blue);
        px(ctx,left+8,top+5,10+(i%4)*8,2,'#bedcf1');
      }
      ctx.restore();
    }
  }

  function draw(ctx,img,sx,sy,sw,sh,x,y,w,h,time,{ night=true,plane='both',trip=4.8,metroView,still=false }={}) {
    ctx.drawImage(img,sx,sy,sw,sh,x,y,w,h);
    const file = img.src.slice(img.src.lastIndexOf('/')+1).split('.')[0];
    const profile = profiles.get(file);
    if (!profile || (!time && !(still && profile.station && plane!=='floor'))) return;
    const base = ctx.globalAlpha;
    ctx.save();
    ctx.beginPath();
    ctx.rect(x,y,w,h);
    ctx.clip();
    ctx.translate(x-sx*w/sw,y-sy*h/sh);
    ctx.scale(img.naturalWidth*w/sw/unit,img.naturalHeight*h/sh/unit);
    if (plane!=='floor') {
      if (profile.station) drawStation(ctx,time,base,metroView,profile.station,still);
      if (profile.railcar) drawRailcar(ctx,img,time,trip,base,metroView);
      if (profile.sky) drawSky(ctx,profile.sky,time,base,night);
    }
    if (!time) { ctx.restore(); return; }
    if (profile.wind.length) {
      const {a,d,e,f} = ctx.getTransform();
      sceneWind.draw(ctx,img,profile.wind,time,base,{
        left:-e/a,right:(ctx.canvas.width-e)/a,
        top:Math.max(-f/d,sy/img.naturalHeight*unit),
        bottom:Math.min((ctx.canvas.height-f)/d,(sy+sh)/img.naturalHeight*unit),
      },night);
    }
    if (plane!=='floor') {
      if (profile.water) drawWater(ctx,profile.water,time,base);
      if (profile.surf) drawSurface(ctx,profile.surf,time,base);
      if (profile.falls) drawFalls(ctx,profile.falls,time,base);
      if (profile.rain) drawRain(ctx,profile.rain,time,base);
      if (profile.mist) drawAir(ctx,profile.mist,time,base);
      if (profile.smoke) drawSmoke(ctx,profile.smoke,time,base);
      if (profile.steam) drawAir(ctx,profile.steam.map(([px,py,spread])=>[px-13,py-73,spread,65,silver]),time,base*1.30);
      if (profile.leaves) drawLeaves(ctx,profile.leaves,time,base,night);
      if (profile.dust) drawDust(ctx,profile.dust,time,base);
      if (profile.beacons) drawBeacons(ctx,profile.beacons,time,base);
    }
    if (profile.lights) drawLights(ctx,profile.lights,time,base,night,plane);
    if (profile.fire) drawFire(ctx,profile.fire,time,base,plane);
    ctx.restore();
  }

  return { draw };
})();
