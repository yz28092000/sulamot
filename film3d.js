/* הסרטים בתלת ממד. נבנה מ-src/film3d בעזרת build.py: לא עורכים כאן */
(()=>{'use strict';
/* המאגר: כל מה שאפשר לבחור בתסריט. מוסיפים כאן, ומיד מופיע במסך */
const KIPA='#23408f';
const CHARS={
  yossi:{n:'יוסי',k:'p',s:1,skin:'#f3c39c',hair:'#6b3f22',top:'#2f7fe0',vest:1,leg:'#22305e',kipa:KIPA,peot:1},
  dani:{n:'דני',k:'p',s:1,skin:'#f7cfa8',hair:'#d08a35',top:'#2fa566',leg:'#3c4358',kipa:'#7a2f3c',peot:1},
  natan:{n:'נתן',k:'p',s:.95,skin:'#d99f72',hair:'#2b1d18',top:'#e4572e',leg:'#2a3150',kipa:'#20242f',peot:1,glasses:1},
  aba:{n:'אבא',k:'p',s:1.27,skin:'#f0bf97',hair:'#4a2d1c',top:'#262c3f',suit:1,leg:'#262c3f',hat:'#1b1e2a',beard:'#4a2d1c'},
  saba:{n:'סבא',k:'p',s:1.2,skin:'#f2c6a4',hair:'#eceff4',top:'#6d7690',suit:1,leg:'#4b526a',kipa:'#1b1e2a',beard:'#f3f5f9',glasses:1},
  more:{n:'המורה',k:'p',s:1.27,skin:'#e8b48a',hair:'#a4552a',top:'#39406b',suit:1,leg:'#232842',hat:'#1b1e2a',beard:'#a4552a'},
  seller:{n:'המוכר',k:'p',s:1.24,skin:'#eab88f',hair:'#3a2820',top:'#f4f6fb',apron:'#2fa566',leg:'#3b4663',kipa:'#20242f',beard:'#3a2820'},
  fireman:{n:'הכבאי',k:'p',s:1.27,skin:'#eebb92',hair:'#3a2820',top:'#d8352c',belt:'#ffd23f',leg:'#d8352c',helmet:'#ffd23f',beard:'#3a2820'},
  postman:{n:'הדוור',k:'p',s:1.24,skin:'#e3ab80',hair:'#5b3620',top:'#2b6fc9',belt:'#f0f3fa',leg:'#1f3a72',cap:'#1f3a72',beard:'#5b3620',bag:1},
  yaakov:{n:'יעקב',k:'p',s:1,skin:'#f1c19a',hair:'#3a2820',top:'#7b4fd0',vest:1,leg:'#2a3150',kipa:'#20242f',peot:1},
  menachem:{n:'מנחם',k:'p',s:.95,skin:'#f6cda6',hair:'#b5652a',top:'#f2a81d',leg:'#3c4358',kipa:'#23408f',peot:1},
  moshe:{n:'משה',k:'p',s:.98,skin:'#eebb92',hair:'#5b3620',top:'#f8fafe',leg:'#22305e',kipa:'#1b1e2a',peot:1},
  man:{n:'בעל הכלב',k:'p',s:1.25,skin:'#ecb98f',hair:'#7a4a28',top:'#3f5a52',suit:1,leg:'#2d3b38',hat:'#1b1e2a',beard:'#7a4a28'},
  shmuli:{n:'שמוליק',k:'p',s:.8,skin:'#f7cfa8',hair:'#c98a3a',top:'#5db7f5',leg:'#2a3150',kipa:'#7a2f3c',peot:1},
  chaim:{n:'חיים',k:'p',s:1.02,skin:'#f3c39c',hair:'#5b3620',top:'#262c3f',vest:1,leg:'#1f2433',cap:'#1b1e2a',peot:1},
  bar:{n:'בר המצווה',k:'p',s:1.08,skin:'#f0bf97',hair:'#4a2d1c',top:'#262c3f',suit:1,leg:'#262c3f',hat:'#1b1e2a',peot:1},
  bachur:{n:'הבחור',k:'p',s:1.2,skin:'#eebb92',hair:'#3a2820',top:'#262c3f',suit:1,leg:'#262c3f',hat:'#1b1e2a'},
  dod:{n:'הדוד',k:'p',s:1.25,skin:'#eab88f',hair:'#6b3f22',top:'#2b4a7a',suit:1,leg:'#22305e',kipa:'#1b1e2a',beard:'#6b3f22'},
  rav:{n:'הרב',k:'p',s:1.25,skin:'#f0c7a4',hair:'#c9cedb',top:'#1b1e2a',coat:1,leg:'#1b1e2a',hat:'#14161f',beard:'#dfe3ec',glasses:1},
  hasid:{n:'החסיד',k:'p',s:1.27,skin:'#eebb92',hair:'#7a4a28',top:'#1b1e2a',coat:1,sash:'#2a2f45',leg:'#f4f6fb',hk:'sht',beard:'#7a4a28',peot:1},
  zaken:{n:'הזקן',k:'p',s:1.15,skin:'#ecc3a0',hair:'#f3f5f9',top:'#5b4636',suit:1,leg:'#4a3a30',hat:'#3a2d24',beard:'#f3f5f9'},
  doctor:{n:'הרופא',k:'p',s:1.25,skin:'#eab88f',hair:'#3a2820',top:'#f8fafe',coat:1,suit:1,leg:'#3b4663',kipa:'#23408f',beard:'#3a2820',glasses:1,steth:1},
  baker:{n:'האופה',k:'p',s:1.24,skin:'#f0bf97',hair:'#a4552a',top:'#f8fafe',apron:'#e9edf5',leg:'#4b526a',hk:'chef',beard:'#a4552a'},
  farmer:{n:'החקלאי',k:'p',s:1.26,skin:'#d99f72',hair:'#5b3620',top:'#e4572e',apron:'#2f6fd1',leg:'#2f6fd1',hk:'straw',beard:'#5b3620'},
  builder:{n:'הבנאי',k:'p',s:1.26,skin:'#d99f72',hair:'#2b1d18',top:'#ff8a1f',belt:'#ffe14d',leg:'#3b4663',hk:'hard',beard:'#2b1d18'},
  police:{n:'השוטר',k:'p',s:1.27,skin:'#e8b48a',hair:'#3a2820',top:'#2b57b0',belt:'#1b1e2a',leg:'#1f3a72',cap:'#1f3a72',beard:'#3a2820'},
  driver:{n:'הנהג',k:'p',s:1.24,skin:'#e3ab80',hair:'#4a2d1c',top:'#a9d3ff',leg:'#22305e',cap:'#2fa566',beard:'#4a2d1c'},
  carpenter:{n:'הנגר',k:'p',s:1.25,skin:'#eab88f',hair:'#7a4a28',top:'#2fa566',apron:'#a86c32',leg:'#4b3a2a',kipa:'#1b1e2a',beard:'#7a4a28'},
  /* בעלי מקצוע ודמויות נוספות. np: לא מזוהה מתוך סיפור כתוב, hd: מה מחזיק ב"היוצר הצעיר" */
  avrech:{n:'אברך',k:'p',np:1,s:1.26,skin:'#eebb92',hair:'#3a2820',top:'#262c3f',leg:'#262c3f',suit:1,hat:'#1b1e2a',beard:'#3a2820',glasses:1},
  zhasid:{n:'חסיד צעיר',k:'p',np:1,s:1.25,skin:'#f0bf97',hair:'#a4552a',top:'#1b1e2a',leg:'#1b1e2a',coat:1,sash:'#2a2f45',hk:'round',beard:'#a4552a',peot:1},
  ohasid:{n:'חסיד זקן',k:'p',np:1,s:1.2,skin:'#f2c6a4',hair:'#eceff4',top:'#1b1e2a',leg:'#f4f6fb',coat:1,sash:'#2a2f45',hk:'sht',beard:'#f3f5f9',peot:1,glasses:1},
  sfardi:{n:'רב ספרדי',k:'p',np:1,s:1.24,skin:'#c98e62',hair:'#2a1a10',top:'#1f2433',leg:'#1f2433',coat:1,hat:'#14161f',beard:'#2a1a10'},
  chazan:{n:'חזן',k:'p',np:1,s:1.25,skin:'#eab88f',hair:'#4a2d1c',top:'#262c3f',leg:'#262c3f',suit:1,kipa:'#f4f6fb',beard:'#4a2d1c',tallit:1},
  tokea:{n:'תוקע בשופר',k:'p',np:1,s:1.24,skin:'#f0c7a4',hair:'#dfe3ec',top:'#262c3f',leg:'#262c3f',suit:1,kipa:'#f4f6fb',beard:'#dfe3ec',tallit:1,hd:'📯'},
  shamash:{n:'שמש בית הכנסת',k:'p',np:1,s:1.2,skin:'#e8b48a',hair:'#8d8f98',top:'#5b4636',leg:'#3b3a45',kipa:'#1b1e2a',beard:'#8d8f98',hd:'🕯️'},
  sofer:{n:'סופר סת״ם',k:'p',np:1,s:1.22,skin:'#f0c7a4',hair:'#6b3f22',top:'#1b1e2a',leg:'#1b1e2a',coat:1,kipa:'#14161f',beard:'#6b3f22',peot:1,glasses:1,hd:'🪶'},
  boych:{n:'ילד חסידי',k:'p',np:1,s:0.98,skin:'#f7cfa8',hair:'#d08a35',top:'#262c3f',leg:'#1b1e2a',vest:1,cap:'#14161f',peot:1},
  boysf:{n:'ילד ספרדי',k:'p',np:1,s:1,skin:'#c98e62',hair:'#2a1a10',top:'#2fa566',leg:'#3b4663',kipa:'#2f7fe0'},
  boybag:{n:'ילד עם ילקוט',k:'p',np:1,s:0.98,skin:'#f3c39c',hair:'#5b3620',top:'#ffd23f',leg:'#22305e',kipa:'#1b1e2a',peot:1,back:1},
  cook:{n:'טבח',k:'p',np:1,s:1.24,skin:'#eab88f',hair:'#3a2820',top:'#f8fafe',leg:'#4b526a',hk:'chef',hd:'🍲'},
  medic:{n:'חובש',k:'p',np:1,s:1.22,skin:'#eebb92',hair:'#4a2d1c',top:'#f8fafe',leg:'#3b4663',belt:'#e8453c',kipa:'#1b1e2a',hd:'🩹'},
  shepherd:{n:'רועה צאן',k:'p',np:1,s:1.22,skin:'#d99f72',hair:'#5b3620',top:'#a86c32',leg:'#5b3620',coat:1,sash:'#5b3620',hk:'straw',beard:'#5b3620'},
  pilot:{n:'טייס',k:'p',np:1,s:1.25,skin:'#eebb92',hair:'#3a2820',top:'#23408f',leg:'#1f3a72',belt:'#ffd23f',hk:'pilot'},
  grocer:{n:'ירקן',k:'p',np:1,s:1.22,skin:'#d99f72',hair:'#2b1d18',top:'#ffd98a',leg:'#3b4663',apron:'#3c9d3c',hk:'flat',beard:'#2b1d18',hd:'🍅'},
  barber:{n:'ספר',k:'p',np:1,s:1.23,skin:'#eab88f',hair:'#6b3f22',top:'#ffffff',leg:'#22305e',kipa:'#7a2f3c',beard:'#6b3f22',hd:'✂️'},
  painter:{n:'צבע',k:'p',np:1,s:1.23,skin:'#e8b48a',hair:'#5b3620',top:'#e9edf5',leg:'#e9edf5',apron:'#ffffff',cap:'#ffffff',beard:'#5b3620',hd:'🖌️'},
  plumber:{n:'שרברב',k:'p',np:1,s:1.24,skin:'#eab88f',hair:'#3a2820',top:'#a9d3ff',leg:'#2f6fd1',apron:'#2f6fd1',cap:'#d8352c',beard:'#3a2820',hd:'🔧'},
  elec:{n:'חשמלאי',k:'p',np:1,s:1.24,skin:'#eebb92',hair:'#4a2d1c',top:'#ffe14d',leg:'#3b4663',belt:'#3b4058',hk:'hard',hc:'#ffffff',hd:'💡'},
  fisher:{n:'דייג',k:'p',np:1,s:1.23,skin:'#d99f72',hair:'#8d8f98',top:'#2f6a8a',leg:'#23405a',hk:'flat',hc:'#2f4f5f',beard:'#8d8f98',hd:'🎣'},
  sailor:{n:'מלח',k:'p',np:1,s:1.24,skin:'#e3ab80',hair:'#4a2d1c',top:'#f4f6fb',leg:'#23408f',belt:'#23408f',hk:'sailor',beard:'#4a2d1c'},
  guard:{n:'שומר',k:'p',np:1,s:1.25,skin:'#d99f72',hair:'#2b1d18',top:'#3b4058',leg:'#2a2f45',belt:'#ffd23f',cap:'#2a2f45',beard:'#2b1d18',hd:'🔦'},
  gardener:{n:'גנן',k:'p',np:1,s:1.23,skin:'#e3ab80',hair:'#7a4a28',top:'#ffd98a',leg:'#3c6b3c',apron:'#2fa566',hk:'straw',beard:'#7a4a28',hd:'🌱'},
  mechanic:{n:'מכונאי',k:'p',np:1,s:1.24,skin:'#d99f72',hair:'#2b1d18',top:'#2b4a6a',leg:'#2b4a6a',belt:'#1b1e2a',cap:'#e4572e',beard:'#2b1d18',hd:'🔧'},
  cleaner:{n:'מנקה',k:'p',np:1,s:1.21,skin:'#c98e62',hair:'#2a1a10',top:'#7ab8e8',leg:'#3b4663',kipa:'#1b1e2a',beard:'#2a1a10',hd:'🧹'},
  watchman:{n:'שען',k:'p',np:1,s:1.18,skin:'#f2c6a4',hair:'#c9cedb',top:'#6d5a7a',leg:'#3b3a45',suit:1,kipa:'#1b1e2a',beard:'#c9cedb',glasses:1,hd:'⌚'},
  cobbler:{n:'סנדלר',k:'p',np:1,s:1.18,skin:'#eab88f',hair:'#8d8f98',top:'#c9a27a',leg:'#4b3a2a',apron:'#6b3e1e',hk:'flat',beard:'#8d8f98',hd:'👞'},
  dog:{n:'הכלב',k:'a',s:1,fur:'#c98a4b',fur2:'#fff3e0',ear:'flop'},
  cat:{n:'החתול',k:'a',s:.8,fur:'#f29a3f',fur2:'#fff6e8',ear:'up'},
  car:{n:'המכונית',k:'v',f:1,col:'#2f7fe0'},
  bus:{n:'האוטובוס',k:'v',col:'#2fa566'},
  fire:{n:'הכבאית',k:'v',f:1,col:'#d8352c'},
  tractor:{n:'הטרקטור',k:'v',col:'#f2a81d'}
,
  rabbit:{n:'הארנב',k:'a',s:.72,fur:'#d9d3cc',fur2:'#ffffff',ear:'long'},
  sheep:{n:'הכבשה',k:'a',f:1,s:1.12,fur:'#f7f4ee',fur2:'#e6d5c3',ear:'side',wool:1},
  goat:{n:'העז',k:'a',f:1,s:1.12,fur:'#b98a5e',fur2:'#fff3e0',ear:'side',horn:1},
  cow:{n:'הפרה',k:'a',f:1,s:1.6,fur:'#ffffff',fur2:'#f3b9a8',ear:'side',horn:1,spot:'#3a2d2a'},
  horse:{n:'הסוס',k:'a',s:1.65,fur:'#a0643a',fur2:'#d9ab7c',ear:'up',mane:'#3a2320'},
  donkey:{n:'החמור',k:'a',s:1.4,fur:'#9a9490',fur2:'#e6e1da',ear:'long',mane:'#4a4543'},
  taxi:{n:'המונית',k:'v',f:1,col:'#ffd23f'},
  police_car:{n:'הניידת',k:'v',f:1,col:'#f4f7fd'},
  ambulance:{n:'האמבולנס',k:'v',col:'#ffffff'},
  truck:{n:'המשאית',k:'v',f:1,col:'#7b4fd0'},
  train:{n:'הרכבת',k:'v',f:1,col:'#d8352c'}
};
/* s=גובה ישיבה, c=גובה טיפוס */
const PLACES={
  garden:{n:'הגינה',in:'בגינה',out:1,spots:{tree:{n:'העץ',x:2.6,z:-2.7,c:1.95},bench:{n:'הספסל',x:-2.6,z:-.35,s:.46},flowers:{n:'הפרחים',x:.2,z:-2.6},gate:{n:'השער',x:-3.6,z:-2.9}}},
  street:{n:'הרחוב',in:'ברחוב',out:1,spots:{tree:{n:'העץ',x:2.6,z:-2.7,c:1.95},house:{n:'הבית',x:-1.1,z:-3},bench:{n:'הספסל',x:-2.9,z:-.25,s:.46},stop:{n:'התחנה',x:3.6,z:-.4}}},
  home:{n:'הבית',in:'בבית',spots:{sofa:{n:'הספה',x:-2.3,z:-1.5,s:.5},table:{n:'השולחן',x:1.2,z:-1.3},window:{n:'החלון',x:-.2,z:-2.9},books:{n:'ארון הספרים',x:3.1,z:-2.6,al:['ארון','מדף']}}},
  school:{n:'הכיתה',in:'בכיתה',spots:{board:{n:'הלוח',x:.4,z:-2.9},desk:{n:'השולחן',x:-2.1,z:-1.2},chair:{n:'הכיסא',x:1.5,z:-1,s:.48},door:{n:'הדלת',x:3.7,z:-2.9}}},
  shop:{n:'החנות',in:'בחנות',spots:{counter:{n:'הדלפק',x:-2.2,z:-1.5},shelf:{n:'המדפים',x:.6,z:-2.7,al:['מדף','מדפים']},fruit:{n:'ארגזי הפירות',x:2.9,z:-1.5,al:['ארגז','ארגזים','פירות']}}},
  beit:{n:'בית המדרש',in:'בבית המדרש',al:['מדרש'],spots:{books:{n:'ארון הספרים',x:-1.3,z:-2.7,al:['ארון']},bench:{n:'הספסל',x:1.6,z:-1,s:.46},stender:{n:'הסטנדר',x:-3,z:-1.1},window:{n:'החלון',x:2.6,z:-2.9}}},
  sea:{n:'שפת הים',in:'על שפת הים',al:['ים','חוף'],out:1,spots:{boat:{n:'הסירה',x:-2.6,z:-2.5,s:.62},rock:{n:'הסלע',x:2.7,z:-.7,s:.5},castle:{n:'ארמון החול',x:.3,z:-.9,al:['ארמון']},palm:{n:'הדקל',x:3.6,z:-2.6}}},
  field:{n:'השדה',in:'בשדה',out:1,al:['ערוגה'],spots:{bed:{n:'הערוגה',x:-1.2,z:-1.2},scare:{n:'הדחליל',x:2.2,z:-1.9},fence:{n:'הגדר',x:.6,z:-2.9}}},
  yard:{n:'הסוכה',in:'בסוכה',out:1,al:['חצר'],spots:{table:{n:'השולחן',x:0,z:-.75},bench:{n:'הספסל',x:3.4,z:-.5,s:.46},house:{n:'הבית',x:-5,z:-3}}},
  schoolst:{n:'חצר בית הספר',in:'ליד בית הספר',out:1,al:['ספר'],spots:{door:{n:'הדלת',x:.6,z:-2.9},bench:{n:'הספסל',x:-3,z:-.25,s:.46},stop:{n:'התחנה',x:3.6,z:-.4}}},
  play:{n:'גן המשחקים',in:'בגן המשחקים',out:1,al:['משחקים','מגרש'],spots:{slide:{n:'המגלשה',x:2.6,z:-2.3},swing:{n:'הנדנדה',x:-2.6,z:-1.7,s:.62},sand:{n:'ארגז החול',x:.2,z:-1.2},bench:{n:'הספסל',x:-4.6,z:-.4,s:.46}}},
  shul:{n:'בית הכנסת',in:'בבית הכנסת',al:['כנסת'],spots:{aron:{n:'ארון הקודש',x:0,z:-2.7,al:['ארון']},bima:{n:'הבימה',x:-2.6,z:-1.2},bench:{n:'הספסל',x:2.5,z:-1,s:.46}}},
  /* רקעים של "היוצר הצעיר" (free: לא מופיעים בתסריט של סיפור) */
  hood:{n:'שכונה',free:1,out:1,road:1,spots:{}},
  market:{n:'שוק',free:1,out:1,flat:1,spots:{}},
  shops:{n:'רחוב חנויות',free:1,out:1,road:1,flat:1,spots:{}},
  park:{n:'גן ציבורי',free:1,out:1,spots:{}},
  farm:{n:'חווה',free:1,out:1,spots:{}},
  ocean:{n:'בלב הים',free:1,out:1,flat:1,spots:{}},
  desert:{n:'מדבר',free:1,out:1,flat:1,spots:{}},
  mount:{n:'הרים',free:1,out:1,flat:1,spots:{}},
  river:{n:'נהר',free:1,out:1,spots:{}},
  snow:{n:'שלג',free:1,out:1,flat:1,spots:{}},
  city:{n:'עיר גדולה',free:1,out:1,road:1,flat:1,spots:{}},
  space:{n:'חלל',free:1,out:1,flat:1,sky:['#0a0f33','#2b2566'],spots:{}},
  plain:{n:'רקע חלק',free:1,out:1,flat:1,spots:{}},
  kitchen:{n:'מטבח',free:1,spots:{}},
  bedroom:{n:'חדר שינה',free:1,spots:{}},
  shabbat:{n:'שולחן שבת',free:1,spots:{}},
  lib:{n:'ספרייה',free:1,spots:{}},
  hospital:{n:'חדר בבית חולים',free:1,spots:{}},
  forest:{n:'היער',in:'ביער',out:1,spots:{tree:{n:'העץ',x:2.6,z:-2.7,c:1.95},tent:{n:'האוהל',x:-2.6,z:-2.6},rock:{n:'הסלע',x:-.2,z:-.8,s:.5}}}
};
const TIMES={morning:['בוקר','בבוקר'],noon:['צהריים','בצהריים'],evening:['ערב','בערב'],night:['לילה','בלילה'],cloudy:['יום מעונן','ביום מעונן'],rain:['יום גשום','ביום גשום']};
const EMO={happy:'שמח',calm:'רגוע',sad:'עצוב',angry:'כועס',scared:'מפחד',worried:'מודאג',surprised:'מופתע',shy:'מתבייש',tired:'עייף'};
const ITEMS={ball:'כדור',book:'ספר',key:'מפתח',basket:'סל',flower:'פרח',gift:'מתנה',pencil:'עיפרון',apple:'תפוח',letter:'מכתב',cake:'עוגה',umbrella:'מטרייה',bucket:'דלי',hammer:'פטיש',rope:'חבל',phone:'טלפון',can:'משפך',bread:'חלה',cup:'כוס',broom:'מטאטא',balloon:'בלון',bag:'ילקוט',box:'חבילה',shirt:'חולצה',strawhat:'כובע קש',chain:'שרשרת'};
/* v=[זכר,נקבה], p=מילת יחס, t=סוג היעד, k=מי יכול, w=צורות שמזוהות בכתיבה חופשית */
const ACTS={
  stand:{v:['עומד','עומדת'],k:'pa',w:'עומד עמד קם נעמד'},
  go:{v:['הולך','נוסעת'],vv:['נוסע','נוסעת'],p:'אל',t:'any',k:'pav',w:'הולך הלך ניגש צועד נוסע נסע נוסעת נסעה מתקרב'},
  run:{v:['רץ','רצה'],p:'אל',t:'any',k:'pa',w:'רץ ממהר מיהר'},
  enter:{v:['נכנס','נכנסת'],vv:['מגיע','מגיעה'],k:'pav',w:'נכנס בא מגיע הגיע מגיעה הגיעה חוזר חזר'},
  exit:{v:['יוצא','יוצאת'],vv:['נוסע משם','נוסעת משם'],k:'pav',w:'יוצא יצא עוזב עזב'},
  sit:{v:['יושב','יושבת'],p:'על',t:'sit',k:'pa',w:'יושב ישב מתיישב התיישב'},
  point:{v:['מצביע',''],p:'על',t:'any',k:'p',w:'מצביע הצביע מראה הראה'},
  look:{v:['מסתכל',''],p:'על',t:'any',k:'pa',w:'מסתכל הסתכל מביט הביט רואה ראה'},
  wave:{v:['מנופף לשלום',''],k:'p',w:'מנופף נופף'},
  jump:{v:['קופץ',''],k:'pa',w:'קופץ קפץ'},
  dance:{v:['רוקד',''],k:'p',w:'רוקד רקד'},
  clap:{v:['מוחא כפיים',''],k:'p',w:'מוחא מחא'},
  search:{v:['מחפש',''],p:'',t:'item',k:'p',w:'מחפש חיפש'},
  pick:{v:['מרים',''],p:'את',t:'pick',k:'p',w:'מרים הרים לוקח לקח מוצא מצא'},
  put:{v:['מניח',''],p:'את',t:'pick',k:'p',w:'מניח הניח שם'},
  give:{v:['נותן',''],t:'give',k:'p',w:'נותן נתן מוסר מסר מושיט הושיט מביא הביא'},
  hug:{v:['מחבק',''],p:'את',t:'who',k:'p',w:'מחבק חיבק'},
  read:{v:['קורא בספר',''],k:'p',w:'קורא קרא לומד למד'},
  climb:{v:['מטפס',''],p:'על',t:'climb',k:'p',w:'מטפס טיפס עולה עלה'},
  on:{v:['נמצא',''],p:'על',t:'top',k:'a',w:'נמצא תקוע'},
  down:{v:['יורד',''],k:'pa',w:'יורד ירד'},
  fall:{v:['נופל',''],k:'p',w:'נופל נפל'},
  sleep:{v:['ישן',''],k:'pa',w:'ישן נרדם'},
  cry:{v:['בוכה',''],k:'p',w:'בוכה בכה התייפח'},
  laugh:{v:['צוחק',''],k:'p',w:'צוחק צחק חייך מחייך'},
  eat:{v:['אוכל',''],k:'p',w:'אוכל אכל טועם טעם'},
  drink:{v:['שותה',''],k:'p',w:'שותה שתה'},
  pray:{v:['מתפלל',''],k:'p',w:'מתפלל התפלל'},
  sing:{v:['שר',''],k:'p',w:'שר זימר'},
  write:{v:['כותב',''],k:'p',w:'כותב כתב מצייר צייר צובע צבע'},
  phone:{v:['מדבר בטלפון',''],k:'p',w:'מתקשר התקשר טלפן מטלפן'},
  build:{v:['בונה בפטיש',''],k:'p',w:'בונה בנה מתקן תיקן דופק דפק'},
  water:{v:['משקה את הצמחים',''],k:'p',w:'משקה השקה'},
  sow:{v:['שותל',''],k:'p',w:'שותל שתל זורע זרע'},
  sweep:{v:['מטאטא',''],k:'p',w:'מטאטא טאטא מנקה ניקה'},
  pet:{v:['מלטף',''],p:'את',t:'who',k:'p',w:'מלטף ליטף'},
  shake:{v:['לוחץ יד',''],p:'עם',t:'who',k:'p',w:'לוחץ לחץ'},
  throw:{v:['זורק',''],t:'give',k:'p',w:'זורק זרק'},
  shiver:{v:['רועד',''],k:'pa',w:'רועד רעד'},
  hide:{v:['מתחבא',''],p:'מאחורי',t:'any',k:'pa',w:'מתחבא התחבא'},
  honk:{v:['צופר','צופרת'],k:'v',w:'צופר צפר צופרת צפרה'},
  stop:{v:['עוצר','עוצרת'],k:'v',w:'עוצר עצר עוצרת עצרה עומדת'}
};
const PHRASES={any:['שלום! מה שלומך?','בוא נלך ביחד.','תודה רבה!','אפשר לעזור לך?','סליחה.'],happy:['איזה יופי!','אני כל כך שמח!','הצלחנו!'],sad:['קשה לי עכשיו.','אני עצוב.','חבל מאוד.'],angry:['זה לא הוגן!','אני כועס.','אני צריך רגע להירגע.'],scared:['הצילו!','אני מפחד.','מה זה היה?'],worried:['מה נעשה עכשיו?','איפה זה יכול להיות?'],surprised:['וואו!','לא ציפיתי לזה!'],shy:['אפשר לשחק איתכם?','אני קצת מתבייש.'],tired:['אני עייף.','בוא ננוח קצת.'],calm:['הכול בסדר.','יש לי רעיון.']};
const L=(c,a,t,e,m,x,i)=>({c,a,t:t||'',e:e||'',m:m||'say',x:x||'',i:i||''}), N=x=>L('_n','','','','say',x);

/* קטלוג הציורים (Fluent Emoji 3D של מיקרוסופט, רישיון MIT). קבוצה -> [סימן, שם, גובה, f=עף s=שמיים] לפי הסדר בתמונה art/em_<קבוצה>.webp, 8 בשורה */
const EM={"an":[["🐕","כלב",1.0,""],["🐈","חתול",0.8,""],["🐄","פרה",1.7,""],["🐎","סוס",1.8,""],["🐑","כבשה",1.1,""],["🐐","עז",1.1,""],["🐓","תרנגול",0.8,""],["🐔","תרנגולת",0.7,""],["🐤","אפרוח",0.45,""],["🦆","ברווז",0.6,""],["🐇","ארנב",0.6,""],["🐁","עכבר",0.4,""],["🐢","צב",0.5,""],["🐸","צפרדע",0.45,""],["🐟","דג",0.6,"f"],["🐠","דג צבעוני",0.6,"f"],["🐬","דולפין",1.3,"f"],["🐳","לווייתן משפריץ",2.2,""],["🐙","תמנון",1.0,""],["🦀","סרטן",0.5,""],["🐌","חילזון",0.4,""],["🦋","פרפר",0.5,"f"],["🐝","דבורה",0.4,"f"],["🐞","חיפושית",0.35,""],["🐜","נמלה",0.35,""],["🦉","ינשוף",0.8,""],["🦅","נשר",1.0,"f"],["🐦","ציפור",0.5,""],["🕊️","יונה",0.6,"f"],["🦜","תוכי",0.7,""],["🐧","פינגווין",0.9,""],["🦚","טווס",1.2,""],["🦁","אריה",1.3,""],["🐅","נמר מפוספס",1.3,""],["🐆","ברדלס",1.2,""],["🐘","פיל",2.4,""],["🦒","ג'ירפה",2.9,""],["🦓","זברה",1.7,""],["🐪","גמל",2.0,""],["🐫","גמל דו דבשתי",2.0,""],["🦌","אייל",1.7,""],["🦊","שועל",0.9,""],["🐻","דוב",1.2,""],["🐼","פנדה",1.2,""],["🐨","קואלה",0.9,""],["🐒","קוף",1.0,""],["🦍","גורילה",1.7,""],["🐊","תנין",1.3,""],["🦎","לטאה",0.5,""],["🐍","נחש",0.8,""],["🦔","קיפוד",0.5,""],["🦫","בונה",0.7,""],["🐿️","סנאי",0.6,""],["🦇","עטלף",0.6,"f"],["🐺","זאב",1.1,""],["🐗","חזיר בר",1.0,""],["🦏","קרנף",1.7,""],["🦛","היפופוטם",1.6,""],["🐂","שור",1.7,""],["🐃","תאו",1.7,""],["🦙","למה",1.7,""],["🦘","קנגורו",1.6,""],["🦢","ברבור",1.0,""],["🦩","פלמינגו",1.3,""],["🐋","לווייתן",2.2,""],["🦈","כריש",1.6,"f"],["🦭","כלב ים",1.0,""]],"ob":[["📚","ערימת ספרים",0.5,""],["📖","ספר פתוח",0.5,""],["📕","ספר",0.45,""],["📜","מגילת קלף",0.5,""],["✏️","עיפרון",0.5,""],["🖊️","עט",0.5,""],["📏","סרגל",0.5,""],["✂️","מספריים",0.45,""],["🎒","ילקוט",0.6,""],["🧸","דובי",0.6,""],["⚽","כדור רגל",0.45,""],["🏀","כדור סל",0.45,""],["🪀","יו יו",0.4,""],["🪁","עפיפון",1.0,"f"],["🎈","בלון",1.0,"f"],["🎁","מתנה",0.6,""],["🧩","פאזל",0.45,""],["🪑","כיסא",0.9,""],["🛏️","מיטה",1.1,""],["🛋️","ספה",1.4,""],["🚪","דלת",1.9,""],["🪟","חלון",1.1,"f"],["🕰️","שעון שולחן",0.6,""],["⏰","שעון מעורר",0.45,""],["💡","נורה",0.5,""],["🕯️","נר",0.5,""],["🔦","פנס",0.45,""],["🧯","מטף",0.6,""],["🔑","מפתח",0.4,""],["🗝️","מפתח עתיק",0.4,""],["🔨","פטיש",0.5,""],["🪚","מסור",0.5,""],["🔧","מפתח ברגים",0.45,""],["🪛","מברג",0.45,""],["🧰","ארגז כלים",0.6,""],["🪜","סולם",2.0,""],["🧹","מטאטא",1.1,""],["🧺","סל",0.6,""],["🪣","דלי",0.55,""],["🧽","ספוג",0.3,""],["🧴","בקבוק סבון",0.4,""],["🧼","סבון",0.3,""],["🪥","מברשת שיניים",0.4,""],["🛁","אמבטיה",1.2,""],["🚿","מקלחת",0.8,"f"],["☂️","מטרייה",0.9,""],["🌂","מטרייה סגורה",0.8,""],["💼","תיק מסמכים",0.6,""],["👜","תיק יד",0.6,""],["🧳","מזוודה",0.8,""],["📦","חבילה",0.6,""],["✉️","מכתב",0.4,""],["📮","תיבת דואר",1.0,""],["📞","טלפון",0.45,""],["💻","מחשב",0.5,""],["🖨️","מדפסת",0.6,""],["⌚","שעון יד",0.4,""],["👓","משקפיים",0.35,""],["🎩","כובע",0.45,""],["👞","נעל",0.4,""],["🧦","גרביים",0.45,""],["🧤","כפפות",0.45,""],["🧣","צעיף",0.5,""],["🪙","מטבע",0.35,""],["💰","שק כסף",0.5,""],["🎖️","מדליה",0.45,""],["🔔","פעמון",0.45,""],["🎺","חצוצרה",0.5,""],["🎻","כינור",0.6,""],["🥁","תוף",0.6,""],["🪘","תוף גבוה",0.7,""],["🎹","פסנתר",0.8,""],["🧭","מצפן",0.4,""],["🗺️","מפה",0.55,""],["🔭","טלסקופ",1.0,""],["🔬","מיקרוסקופ",0.6,""],["🧲","מגנט",0.4,""],["⚖️","מאזניים",0.6,""],["🛒","עגלת קניות",0.9,""],["🪴","עציץ",0.7,""],["🖼️","תמונה",0.9,"f"],["🪞","מראה",0.8,"f"],["🧵","חוט",0.35,""],["🪡","מחט",0.35,""]],"fd":[["🍞","לחם",0.45,""],["🥖","בגט",0.45,""],["🥨","כעך",0.45,""],["🥯","בייגל",0.45,""],["🧀","גבינה",0.45,""],["🥚","ביצה",0.45,""],["🍳","ביצת עין",0.45,""],["🥞","פנקייק",0.45,""],["🧇","ופל",0.45,""],["🍕","פיצה",0.45,""],["🍝","ספגטי",0.45,""],["🍲","מרק",0.45,""],["🥗","סלט",0.45,""],["🍚","אורז",0.45,""],["🍛","תבשיל",0.45,""],["🥘","מחבת תבשיל",0.45,""],["🫕","סיר",0.45,""],["🥣","קערה",0.45,""],["🍪","עוגייה",0.45,""],["🍩","סופגנייה",0.45,""],["🍰","פרוסת עוגה",0.45,""],["🎂","עוגה",0.45,""],["🧁","קאפקייק",0.45,""],["🍫","שוקולד",0.45,""],["🍬","סוכרייה",0.45,""],["🍭","סוכרייה על מקל",0.45,""],["🍯","דבש",0.45,""],["🥛","חלב",0.45,""],["🧃","מיץ",0.45,""],["🍵","תה",0.45,""],["☕","קפה",0.45,""],["🍎","תפוח",0.45,""],["🍏","תפוח ירוק",0.45,""],["🍐","אגס",0.45,""],["🍊","תפוז",0.45,""],["🍋","לימון",0.45,""],["🍌","בננה",0.45,""],["🍉","אבטיח",0.45,""],["🍇","ענבים",0.45,""],["🍓","תות",0.45,""],["🫐","אוכמניות",0.45,""],["🍒","דובדבן",0.45,""],["🍑","אפרסק",0.45,""],["🥭","מנגו",0.45,""],["🍍","אננס",0.45,""],["🥥","קוקוס",0.45,""],["🥝","קיווי",0.45,""],["🍅","עגבנייה",0.45,""],["🥑","אבוקדו",0.45,""],["🥦","ברוקולי",0.45,""],["🥬","חסה",0.45,""],["🥒","מלפפון",0.45,""],["🌶️","פלפל חריף",0.45,""],["🫑","פלפל",0.45,""],["🌽","תירס",0.45,""],["🥕","גזר",0.45,""],["🧄","שום",0.45,""],["🧅","בצל",0.45,""],["🥔","תפוח אדמה",0.45,""],["🍠","בטטה",0.45,""],["🥜","בוטנים",0.45,""],["🌰","ערמון",0.45,""],["🫘","שעועית",0.45,""]],"vh":[["🚗","מכונית אדומה",1.4,""],["🚕","מונית ציור",1.4,""],["🚙","ג'יפ",1.5,""],["🚌","אוטובוס צהוב",2.0,""],["🚎","חשמלית גלגלים",2.0,""],["🚑","אמבולנס ציור",1.8,""],["🚒","כבאית ציור",1.9,""],["🚓","ניידת ציור",1.4,""],["🚚","משאית משלוחים",1.9,""],["🚛","משאית גדולה",2.1,""],["🚜","טרקטור ירוק",1.8,""],["🛻","טנדר",1.5,""],["🏍️","אופנוע",1.2,""],["🛵","קטנוע",1.2,""],["🚲","אופניים",1.2,""],["🛴","קורקינט",1.1,""],["🚂","קטר",2.0,""],["🚆","רכבת מהירה",2.1,""],["🚇","רכבת תחתית",2.0,""],["🚊","רכבת קלה",2.1,""],["✈️","מטוס",1.7,"f"],["🚁","מסוק",1.6,"f"],["🚀","חללית",2.0,""],["🛸","צלחת מעופפת",1.4,"f"],["⛵","מפרשית",2.0,""],["🚤","סירת מנוע",1.4,""],["🛳️","אוניית נוסעים",2.4,""],["⛴️","מעבורת",2.2,""],["🚢","אונייה",2.4,""],["🛶","קאנו",1.0,""],["⚓","עוגן",0.9,""],["🚦","רמזור",1.5,""],["🚧","מחסום",0.9,""],["⛽","תחנת דלק",1.4,""],["🎡","גלגל ענק",3.2,""],["🎠","סוס קרוסלה",1.7,""]],"na":[["🌳","עץ",2.8,""],["🌲","אורן",2.8,""],["🌴","דקל",2.9,""],["🌵","קקטוס",1.4,""],["🌾","שיבולים",0.9,""],["🌿","ענף",0.6,""],["☘️","תלתן",0.4,""],["🍀","תלתן ארבעה",0.4,""],["🍁","עלה אדום",0.4,""],["🍂","עלי שלכת",0.5,""],["🍃","עלים ברוח",0.6,"f"],["🌷","צבעוני",0.6,""],["🌹","ורד",0.6,""],["🌻","חמנית",1.1,""],["🌼","פרח לבן",0.5,""],["🌸","פריחה",0.45,""],["💐","זר פרחים",0.6,""],["🍄","פטרייה",0.5,""],["🪨","סלע",0.8,""],["🪵","בול עץ",0.6,""],["🌊","גל",1.4,""],["🔥","אש",0.9,""],["💧","טיפה",0.4,"f"],["❄️","פתית שלג",0.5,"f"],["⛄","איש שלג",1.3,""],["☀️","שמש",1.3,"s"],["🌤️","שמש ועננים",1.4,"s"],["⛅","מעונן חלקית",1.4,"s"],["🌧️","ענן גשם",1.4,"s"],["⛈️","סופה",1.5,"s"],["🌩️","ענן ברק",1.5,"s"],["🌈","קשת",2.0,"s"],["🌙","ירח",1.1,"s"],["⭐","כוכב",0.6,"s"],["🌟","כוכב זוהר",0.7,"s"],["✨","נצנוצים",0.7,"f"],["☁️","ענן",1.2,"s"],["🌪️","סופת טורנדו",2.3,""],["🌋","הר געש",3.0,""],["🏔️","הר מושלג",3.2,""],["🗻","הר",3.0,""],["🏝️","אי",2.4,""]],"xt":[["🩹","",0.45,""],["🪶","",0.45,""],["🖌️","",0.45,""],["🎣","",0.45,""],["🌱","",0.45,""],["📯","",0.45,""],["🥤","",0.45,""],["🕎","",0.45,""],["👟","",0.45,""],["🥾","",0.45,""],["👔","",0.45,""],["🧥","",0.45,""],["💈","",0.45,""],["🪒","",0.45,""],["💊","",0.45,""],["🔌","",0.45,""],["📻","",0.45,""],["🦐","",0.45,""],["🍦","",0.45,""],["🍨","",0.45,""],["🍧","",0.45,""],["🪖","",0.45,""],["🕶️","",0.45,""],["🍗","",0.45,""],["🥩","",0.45,""],["🍖","",0.45,""]]};

/* בונה את הצעצועים: דמויות, רכבים, חפצים ותפאורה */
const T3=THREE, mats=new Map();
function M(c,o={}){const k=c+JSON.stringify(o);if(!mats.has(k))mats.set(k,new T3.MeshStandardMaterial({color:c,roughness:.34,metalness:0,...o}));return mats.get(k)}
const geos=new Map(), G=(k,f)=>{if(!geos.has(k))geos.set(k,f());return geos.get(k)};
function mesh(g,c,x=0,y=0,z=0,o){const m=new T3.Mesh(g,c.isMaterial?c:M(c,o));m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;return m}
const sph=(r,c,x,y,z,sx=1,sy=1,sz=1)=>{const m=mesh(G('s'+r,()=>new T3.SphereGeometry(r,28,20)),c,x,y,z);m.scale.set(sx,sy,sz);return m};
const cap=(r,l,c,x,y,z)=>mesh(G('c'+r+'_'+l,()=>new T3.CapsuleGeometry(r,l,6,18)),c,x,y,z);
const cyl=(a,b,h,c,x,y,z)=>mesh(G('y'+a+'_'+b+'_'+h,()=>new T3.CylinderGeometry(a,b,h,28)),c,x,y,z);
const dome=(r,t0,t1,c,o)=>mesh(G('d'+r+t0+'_'+t1,()=>new T3.SphereGeometry(r,30,16,0,Math.PI*2,t0,t1-t0)),c,0,0,0,{side:2,...o});
function box(w,h,d,c,x,y,z,r=.06){
  r=Math.min(r,w/2-.001,h/2-.001,d/2-.001);
  const g=G('b'+[w,h,d,r],()=>{const s=new T3.Shape(),a=w/2-r,b=h/2-r;s.moveTo(-a,-b);s.lineTo(a,-b);s.lineTo(a,b);s.lineTo(-a,b);
    const e=new T3.ExtrudeGeometry(s,{depth:d-2*r,bevelEnabled:true,bevelSize:r,bevelThickness:r,bevelSegments:4,curveSegments:4});e.translate(0,0,-(d-2*r)/2);return e});
  return mesh(g,c,x,y,z)}
const grp=(...k)=>{const g=new T3.Group();k.forEach(a=>a&&g.add(a));return g};
const at=(o,x,y,z,ry=0,s=1)=>{o.position.set(x,y,z);o.rotation.y=ry;o.scale.setScalar(s);return o};
const rot=(o,x=0,y=0,z=0)=>{o.rotation.set(x,y,z);return o};

/* ---------- פנים מצוירות שמשתנות לפי הרגש ---------- */
const FACE={calm:[0,0,1,.25],happy:[.08,.14,1,1.05],sad:[.02,.42,.85,-.8],angry:[-.12,-.5,.85,-.55],scared:[.14,.35,1.22,-.5],worried:[.06,.38,1,-.35],surprised:[.2,0,1.3,0],shy:[.05,.18,.8,.45],tired:[0,.2,.4,-.1]};
function makeFace(r,animal,brow){
  const cv=document.createElement('canvas');cv.width=256;cv.height=192;const x=cv.getContext('2d'),tx=new T3.CanvasTexture(cv);tx.colorSpace=T3.SRGBColorSpace;tx.anisotropy=4;
  const m=new T3.Mesh(new T3.SphereGeometry(r*1.012,30,20,Math.PI/2-1.1,2.2,.82,1.5),new T3.MeshStandardMaterial({map:tx,transparent:true,roughness:.4,depthWrite:false}));
  let last='';
  m.draw=(emo,blink,open)=>{const key=emo+blink+open;if(key===last)return;last=key;
    const [by,ba,es,mc]=FACE[emo]||FACE.calm;x.clearRect(0,0,256,192);x.lineCap='round';
    for(const s of[-1,1]){const cx=128+s*40,cy=78;
      if(['shy','scared','happy'].includes(emo)){x.fillStyle='rgba(235,90,80,'+(emo==='shy'?.5:.24)+')';x.beginPath();x.ellipse(128+s*66,112,17,11,0,0,7);x.fill()}
      if(blink){x.strokeStyle='#231a1c';x.lineWidth=5;x.beginPath();x.arc(cx,cy-3,11,.25*Math.PI,.75*Math.PI);x.stroke()}
      else{const big=es>1.1;if(big){x.fillStyle='#fff';x.beginPath();x.ellipse(cx,cy,17,20,0,0,7);x.fill()}
        x.fillStyle='#231a1c';x.beginPath();x.ellipse(cx,cy,big?9:11,big?11:14*es,0,0,7);x.fill();x.fillStyle='#fff';x.beginPath();x.arc(cx-3,cy-5*Math.min(1,es),3.6,0,7);x.fill()}
      x.strokeStyle=brow;x.lineWidth=8;x.beginPath();const Y=46-by*60,dy=ba*17;x.moveTo(cx-s*16,Y-dy);x.lineTo(cx+s*16,Y+dy);x.stroke();
      if(emo==='sad'){x.fillStyle='#5db7f5';x.beginPath();x.ellipse(cx+s*7,108,6,9,0,0,7);x.fill()}}
    if(animal){x.fillStyle='#3a2320';x.beginPath();x.ellipse(128,104,11,8,0,0,7);x.fill()}
    const my=animal?126:124;
    if(open||emo==='surprised'){x.fillStyle='#7c2130';x.beginPath();x.ellipse(128,my+4,open===2?17:12,open===2?15:9+(emo==='surprised'?5:0),0,0,7);x.fill();x.fillStyle='#f08a8a';x.beginPath();x.ellipse(128,my+10,8,4,0,0,7);x.fill()}
    else{x.strokeStyle='#7c2130';x.lineWidth=6;x.beginPath();x.moveTo(104,my-mc*5+3);x.quadraticCurveTo(128,my+mc*20+3,152,my-mc*5+3);x.stroke()}
    tx.needsUpdate=true};
  m.draw('calm',0,0);return m}

/* ---------- אדם ---------- */
function person(d){
  const root=grp(),body=grp(),tor=grp(),head=grp(),J={};root.add(body);body.add(tor);tor.position.y=.52;
  const top=d.top,prof=[[.02,0],[.2,0],[.235,.05],[.225,.2],[.205,.36],[.15,.45],[.09,.5],[.02,.5]];
  tor.add(mesh(G('tor',()=>new T3.LatheGeometry(prof.map(p=>new T3.Vector2(...p)),32)),d.vest?'#f6f8fc':top));
  if(d.vest)tor.add(mesh(G('vest',()=>new T3.LatheGeometry(prof.slice(1,5).map(p=>new T3.Vector2(p[0]+.012,p[1])),32,.35,Math.PI*2-.7)),top,0,0,0,{side:2}));
  if(d.suit){tor.add(mesh(G('shirt',()=>new T3.LatheGeometry([[.214,.24],[.207,.36],[.153,.452],[.1,.5]].map(p=>new T3.Vector2(p[0]+.006,p[1])),16,-.42,.84)),'#ffffff',0,0,0,{side:2}));for(const y of[.08,.17])tor.add(sph(.018,'#cfd5e6',0,y,.238))}
  if(d.apron)tor.add(mesh(G('apron',()=>new T3.LatheGeometry([[.25,-.06],[.247,.05],[.236,.2],[.219,.34]].map(p=>new T3.Vector2(...p)),20,-1,2)),d.apron,0,0,0,{side:2}));
  if(d.coat){tor.add(mesh(G('coat',()=>new T3.LatheGeometry([[.31,-.3],[.3,-.27],[.262,-.05],[.243,.06]].map(p=>new T3.Vector2(...p)),32)),top,0,0,0,{side:2}));if(d.sash)tor.add(cyl(.246,.25,.07,d.sash,0,.07,0))}
  if(d.tallit){const tl=(k,p,c)=>mesh(G(k,()=>new T3.LatheGeometry(p.map(q=>new T3.Vector2(...q)),32,.42,Math.PI*2-.84)),c,0,0,0,{side:2});tor.add(tl('tal',[[.31,-.12],[.285,.1],[.262,.26],[.2,.42],[.12,.49]],'#fbfbf6'),tl('tal2',[[.314,-.08],[.308,-.03]],'#1b1e2a'),tl('tal3',[[.303,0],[.298,.03]],'#1b1e2a'))}
  if(d.back)tor.add(box(.34,.36,.18,'#e4572e',0,.24,-.28,.07),box(.26,.16,.07,'#ffd23f',0,.18,-.39,.03));
  if(d.steth)tor.add(rot(mesh(G('ste',()=>new T3.TorusGeometry(.12,.013,8,24,Math.PI)),'#2a2f45',0,.36,.2),-.35,0,Math.PI),sph(.035,'#aab2c6',0,.22,.25));
  if(d.belt){tor.add(cyl(.24,.243,.05,d.belt,0,.09,0));}
  if(d.bag){const b=box(.26,.2,.12,'#8a5a33',-.3,.06,.05);tor.add(b)}
  if(d.peot)for(const s of[-1,1]){tor.add(cap(.012,.12,'#ffffff',s*.17,-.06,.12))}
  for(const s of[-1,1]){const k=s<0?'l':'r',leg=grp(),kn=grp();leg.position.set(s*.115,.54,0);leg.add(cap(.1,.16,d.leg,0,-.12,0));kn.position.y=-.25;kn.add(cap(.09,.14,d.leg,0,-.1,0),sph(.125,'#1d2130',0,-.215,.045,.95,.62,1.35));leg.add(kn);body.add(leg);J[k+'l']=leg;J[k+'k']=kn;
    const arm=grp(),el=grp();arm.rotation.order='YXZ';arm.position.set(s*.225,.4,0);arm.add(cap(.074,.14,top,s*.02,-.09,0));el.position.set(s*.02,-.2,0);el.add(cap(.066,.1,top,0,-.07,0),cyl(.07,.07,.03,d.suit||d.vest?'#ffffff':top,0,-.15,0),sph(.078,d.skin,0,-.21,0,.9,1.05,1),sph(.034,d.skin,-s*.055,-.18,.045));arm.add(el);tor.add(arm);J[k+'a']=arm;J[k+'e']=el;const h=grp();h.position.set(0,-.25,.03);el.add(h);J[k+'h']=h}
  head.position.y=.47;tor.add(head);const H=grp();H.position.y=.3;H.scale.set(1.04,.98,1);head.add(H);const R=.3;
  H.add(mesh(G('head',()=>new T3.SphereGeometry(R,36,28)),d.skin),sph(.042,d.skin,0,-.035,.3));
  for(const s of[-1,1])H.add(sph(.06,d.skin,s*.3,-.02,0,.6,1,1));
  const face=makeFace(R,0,d.beard==='#f3f5f9'?'#c9cedb':d.hair);H.add(face);
  H.add(rot(dome(.31,0,1.42,d.hair),-.5));
  if(d.kipa)H.add(rot(dome(.323,0,.68,d.kipa),-.42));
  if(d.peot)for(const s of[-1,1])H.add(cap(.026,.12,d.hair,s*.292,-.1,.09),sph(.034,d.hair,s*.292,-.2,.1));
  if(d.beard){const b=dome(.318,1.97,Math.PI,d.beard);b.scale.set(1,1.34,1.04);H.add(b);for(const s of[-1,1])H.add(cap(.045,.14,d.beard,s*.277,-.07,.09));const mu=rot(cap(.02,.1,d.beard,0,-.083,.302),0,0,Math.PI/2);H.add(mu)}
  if(d.hk==='sht')H.add(mesh(G('sht',()=>new T3.TorusGeometry(.27,.115,14,34)),'#6b4226',0,.2,-.01),cyl(.25,.27,.14,'#14161f',0,.24,-.01));if(d.hk==='sht'){H.children[H.children.length-2].rotation.x=Math.PI/2;for(let i=0;i<14;i++)H.add(sph(.06,i%2?'#8a5a34':'#5a3519',Math.cos(i*.449)*.36,.21+(i%3)*.03,Math.sin(i*.449)*.36,1,1.5,1))}
  if(d.hk==='chef')H.add(cyl(.27,.26,.16,'#ffffff',0,.26,-.01),sph(.2,'#ffffff',-.13,.42,0),sph(.2,'#ffffff',.13,.42,0),sph(.2,'#ffffff',0,.46,-.09),sph(.18,'#ffffff',0,.42,.1));
  if(d.hk==='hard'){const y1=d.hc||'#ffc21a',y2=d.hc?'#dfe5f0':'#eaa900';H.add(rot(dome(.35,0,1.4,y1),-.1),rot(cyl(.4,.41,.03,y2,0,.07,.02),-.08),box(.07,.05,.5,y2,0,.33,-.02,.02))}
  if(d.hk==='round'){const o=dome(.29,0,1.35,'#1b1e2a');o.position.y=.14;H.add(cyl(.42,.42,.03,'#1b1e2a',0,.17,0),o,cyl(.292,.295,.05,'#3b4058',0,.2,0))}
  if(d.hk==='flat')H.add(rot(sph(.33,d.hc||'#6d6f78',0,.2,.02,1.08,.36,1.12),.12),rot(cyl(.2,.24,.03,'#54565e',0,.15,.24),.15));
  if(d.hk==='sailor')H.add(cyl(.33,.29,.1,'#ffffff',0,.22,0),cyl(.292,.296,.05,'#23408f',0,.17,0),sph(.04,'#23408f',0,.29,0));
  if(d.hk==='pilot')H.add(cyl(.36,.31,.14,'#ffffff',0,.23,-.02),cyl(.312,.315,.06,'#1f3a72',0,.16,-.01),box(.1,.08,.03,'#ffd23f',0,.2,.31,.02),rot(cyl(.2,.24,.025,'#14161f',0,.13,.2),.16));
  if(d.hk==='straw')H.add(cyl(.5,.5,.03,'#f0c45c',0,.17,0),cyl(.2,.28,.2,'#f0c45c',0,.27,0),cyl(.283,.287,.05,'#d8352c',0,.2,0));
  if(d.hat)H.add(cyl(.45,.45,.03,d.hat,0,.17,0),cyl(.25,.3,.25,d.hat,0,.3,0),cyl(.303,.306,.05,'#3b4058',0,.21,0));
  if(d.helmet){const g=dome(.345,0,1.35,d.helmet);H.add(rot(g,-.12),rot(cyl(.43,.43,.03,d.helmet,0,.085,-.03),-.1),box(.12,.14,.05,'#ffffff',0,.2,.3))}
  if(d.cap){H.add(cyl(.33,.31,.13,d.cap,0,.21,-.02),rot(mesh(G('visor',()=>new T3.CylinderGeometry(.3,.3,.025,24,1,false,-1.2,2.4)),'#16233f',0,.15,.1),.12))}
  if(d.glasses)for(const s of[-1,1])H.add(mesh(G('gl',()=>new T3.TorusGeometry(.066,.011,8,24)),'#2a2f45',s*.112,.025,.297));
  root.scale.setScalar(d.s);
  return{root,body,tor,head,face,J,h:1.62*d.s,kind:'p',s:d.s}}

/* ---------- חיה ---------- */
function animal(d){
  const root=grp(),body=grp(),J={};root.add(body);
  const tor=grp();tor.position.y=.38;body.add(tor);tor.add(rot(cap(.19,.3,d.fur,0,0,-.05),Math.PI/2),sph(.15,d.fur2,0,-.06,.14));
  [['lf',-1,.17],['rf',1,.17],['lb',-1,-.24],['rb',1,-.24]].forEach(([k,s,z])=>{const l=grp();l.position.set(s*.11,.34,z);l.add(cap(.06,.16,d.fur,0,-.14,0),sph(.075,d.fur2,0,-.27,.03,1,.8,1.25));body.add(l);J[k]=l});
  const tail=grp();tail.position.set(0,.08,-.36);tail.add(rot(cap(.045,.3,d.fur,0,.15,-.08),-.5),sph(.055,d.fur2,0,.32,-.17));tor.add(tail);J.tail=tail;
  const head=grp();head.position.set(0,.2,.26);tor.add(head);const H=grp();H.position.y=.14;head.add(H);H.add(sph(.235,d.fur,0,0,0,1.06,.96,1),sph(.12,d.fur2,0,-.075,.15,1.15,.75,.9));
  const f=makeFace(.255,1,d.ear==='up'?'#a35d15':'#7d4f25');f.scale.set(1.06,.96,1.02);H.add(f);
  for(const s of[-1,1]){if(d.ear==='up'){const e=mesh(G('ear',()=>new T3.ConeGeometry(.095,.19,18)),d.fur,s*.15,.225,0);e.rotation.z=-s*.3;H.add(e)}else if(d.ear==='long'){const e=rot(cap(.055,.26,d.fur,s*.1,.33,-.02),-.12,0,-s*.16);H.add(e,rot(cap(.028,.2,'#f3b9a8',s*.105,.33,.03),-.12,0,-s*.16))}else if(d.ear==='side'){const e=sph(.09,d.wool?d.fur2:d.fur,s*.26,.05,0,1.5,.55,.7);e.rotation.z=s*-.25;H.add(e)}else{const e=sph(.1,'#8a5a2c',s*.235,.02,0,.5,1.35,.9);e.rotation.z=s*.25;H.add(e)}}
  if(d.wool){for(let i=0;i<26;i++){const a=i*2.4,q=(i/25-.5)*.62;tor.add(sph(.105,i%3?'#ffffff':'#f1ede4',Math.cos(a)*.19,.03+Math.sin(a)*.17,q-.05))}for(let i=0;i<7;i++)H.add(sph(.08,'#ffffff',Math.cos(i*.9)*.12,.21,Math.sin(i*.9)*.12-.02))}
  if(d.horn)for(const s of[-1,1])H.add(rot(mesh(G('horn',()=>new T3.ConeGeometry(.035,.17,12)),'#efe3c8',s*.11,.27,0),-.2,0,-s*.35));
  if(d.spot)[[.14,.08,.05,.11],[-.16,.03,-.15,.12],[.13,.05,-.25,.1],[-.12,.12,.08,.08]].forEach(([x,y,z,r])=>tor.add(sph(r,d.spot,x,y,z,.7,.9,1.1)));
  if(d.mane){for(let i=0;i<8;i++)tor.add(sph(.065,d.mane,0,.33-i*.035,.17-i*.035,.6,1.2,1));for(let i=0;i<4;i++)H.add(sph(.06,d.mane,0,.24-i*.05,-.06-i*.055,.7,1,1));H.children[1].scale.set(1.05,1,1.35);H.children[1].position.set(0,-.09,.17)}
  if(!d.wool&&!d.horn&&!d.mane&&d.ear!=='long')tor.add(rot(mesh(G('collar',()=>new T3.TorusGeometry(.15,.025,10,28)),'#d8352c',0,.12,.22),1.1));
  root.scale.setScalar(d.s);
  return{root,body,tor,head,face:f,J,h:.98*d.s,kind:'a',s:d.s}}

/* ---------- רכב: החזית פונה לציר x החיובי ---------- */
function vehicle(id,d){
  const root=grp(),b=grp(),W=[];root.add(b);const gl='#bfe6ff',c=d.col,wheel=(x,r=.24)=>{for(const z of[-.42,.42]){const g=grp(rot(cyl(r,r,.2,'#23262f'),Math.PI/2),rot(cyl(r*.55,r*.55,.22,'#f3f5fa'),Math.PI/2),box(r*.9,.05,.24,'#aab2c6',0,0,0,.02));g.position.set(x,r,z);b.add(g);W.push([g,r])}};
  const lights=x=>{for(const z of[-.3,.3])b.add(sph(.085,'#fff4b8',x,.48,z,.6,1,1))};let h=1.3,len=1;
  const driver=(x,y,sk='#eebb92')=>b.add(sph(.15,sk,x,y,.12),sph(.155,'#23408f',x-.02,y+.035,.12,1,.85,1));
  if(id==='car'){len=1;b.add(box(2,.42,1,c,0,.47,0,.16),box(1.1,.46,.86,gl,-.1,.86,0,.16),box(1.02,.1,.9,c,-.1,1.08,0,.05),box(.08,.4,.9,c,-.05,.86,0,.03),box(2.06,.1,1.04,'#f3f5fa',0,.31,0,.05));lights(1);wheel(-.6);wheel(.62);h=1.25}
  if(id==='bus'){len=1.6;b.add(box(3.2,1.25,1.05,c,0,.98,0,.16),box(3.24,.14,1.09,'#ffffff',0,.62,0,.05));for(let i=0;i<4;i++)b.add(box(.5,.46,1.1,gl,-1.15+i*.62,1.2,0,.07));b.add(box(.06,.6,.86,gl,1.59,1.16,0,.03),box(.44,.82,1.1,gl,1.3,.98,0,.06));lights(1.6);wheel(-1,.27);wheel(1,.27);h=1.75}
  if(id==='fire'){len=1.55;b.add(box(1.95,.8,1,c,-.55,.74,0,.12),box(1,1.05,1,c,.98,.86,0,.16),box(.5,.42,1.04,gl,1.08,1.06,0,.07),box(.06,.42,.8,gl,1.48,1.06,0,.03),box(3.05,.12,1.05,'#ffffff',0,.46,0,.05),box(.24,.14,.5,'#3aa0ff',.95,1.46,0,.06));
    for(const z of[-.16,.16])b.add(box(2.3,.07,.07,'#e9edf5',-.5,1.24,z,.03));for(let i=0;i<8;i++)b.add(box(.06,.06,.36,'#e9edf5',-1.5+i*.28,1.24,0,.02));for(let i=0;i<3;i++)b.add(box(.46,.34,1.03,i%2?'#ffffff':'#ffd23f',-1.2+i*.56,.84,0,.05));lights(1.52);wheel(-.95,.28);wheel(.95,.28);h=1.55}
  if(id==='tractor'){len=1.05;b.add(box(1.2,.42,.6,c,.4,.72,0,.12),box(.62,.3,.8,c,-.42,.62,0,.1),box(.8,.08,.9,c,-.42,1.58,0,.04),cyl(.04,.04,.4,'#3b4058',.6,1.1,.1),box(.3,.1,.42,'#23262f',-.5,.82,0,.04));for(const x of[-.76,-.08])for(const z of[-.36,.36])b.add(cyl(.028,.028,.8,'#3b4058',x,1.18,z));driver(-.45,1.12);b.add(cap(.14,.12,'#2f7fe0',-.47,.9,.12));lights(1);wheel(-.5,.44);wheel(.66,.26);h=1.65}
  if(id==='taxi'||id==='police_car'){len=1;b.add(box(2,.42,1,c,0,.47,0,.16),box(1.1,.46,.86,gl,-.1,.86,0,.16),box(1.02,.1,.9,c,-.1,1.08,0,.05),box(.08,.4,.9,c,-.05,.86,0,.03),box(2.06,.1,1.04,'#2a2f45',0,.31,0,.05));if(id==='taxi')b.add(box(.4,.16,.3,'#ffffff',-.1,1.2,0,.04),box(2.02,.09,1.02,'#1b1e2a',0,.52,0,.02));else b.add(box(2.02,.16,1.02,'#2b57b0',0,.5,0,.03),box(.16,.12,.24,'#3aa0ff',-.1,1.19,.16,.04),box(.16,.12,.24,'#e8453c',-.1,1.19,-.16,.04));lights(1);wheel(-.6);wheel(.62);h=1.35}
  if(id==='ambulance'){len=1.35;b.add(box(1.75,1.15,1.05,c,-.42,.95,0,.12),box(.95,.8,1.02,c,.9,.75,0,.18),box(.5,.36,1.05,gl,.86,.95,0,.08),box(.06,.34,.8,gl,1.32,.93,0,.03),box(2.72,.13,1.09,'#e8453c',0,.62,0,.04),box(.5,.14,1.1,'#e8453c',-.5,1.1,0,.03),box(.14,.5,1.1,'#e8453c',-.5,1.1,0,.03),box(.3,.12,.5,'#3aa0ff',.3,1.58,0,.05));lights(1.34);wheel(-.8,.26);wheel(.85,.26);h=1.7}
  if(id==='truck'){len=1.6;b.add(box(2.1,1.35,1.1,'#f3f5fa',-.5,1.08,0,.08),box(2.14,.2,1.13,c,-.5,.85,0,.04),box(.95,1.1,1.02,c,1.08,.9,0,.16),box(.46,.42,1.06,gl,1.2,1.1,0,.07),box(.06,.42,.82,gl,1.55,1.1,0,.03),box(3.1,.12,.9,'#3b4058',0,.36,0,.04));lights(1.56);wheel(-1.05,.28);wheel(1.02,.28);h=1.8}
  if(id==='train'){len=2.3;b.add(box(1.5,.7,.95,c,1.1,.85,0,.1),rot(cyl(.4,.4,1.3,c,1.35,1.1,0),0,0,Math.PI/2),cyl(.13,.17,.5,'#23262f',1.75,1.62,0),cyl(.2,.14,.14,'#ffd23f',1.75,1.88,0),box(.75,1.25,1,'#2b57b0',.3,1.15,0,.08),box(.4,.4,1.04,gl,.3,1.4,0,.05),box(.95,.1,1.15,c,.3,1.82,0,.05),box(1.9,.75,.95,'#2fa566',-1.35,.85,0,.08),box(2,.09,1.05,'#ffd23f',-1.35,1.26,0,.03),box(.5,.12,.3,'#23262f',-.25,.5,0,.03));for(let i=0;i<3;i++)b.add(box(.38,.3,1,gl,-1.95+i*.6,.98,0,.05));for(const x of[-2,-.8,.35,1.05,1.75])wheel(x,.24);b.add(sph(.1,'#fff4b8',2.02,1.1,0,.6,1,1));h=1.95}
  return{root,body:b,W,h,len,kind:'v',s:1}}

/* ---------- חפצים ---------- */
const ITEM3={
  ball:()=>grp(sph(.15,'#e4572e',0,0,0),rot(cyl(.152,.152,.05,'#ffffff'),.4)),
  book:()=>grp(box(.24,.3,.07,'#7a2f3c',0,.05,0,.02),box(.21,.27,.05,'#fffaf0',.02,.05,0,.01),box(.1,.06,.08,'#e5ae45',0,.1,0,.01)),
  key:()=>grp(mesh(G('kr',()=>new T3.TorusGeometry(.07,.026,10,24)),'#f0b429',0,.12,0),cap(.024,.16,'#f0b429',0,-.03,0),box(.08,.035,.035,'#f0b429',.04,-.08,0,.01),box(.06,.035,.035,'#f0b429',.035,-.02,0,.01)),
  basket:()=>grp(cyl(.19,.14,.17,'#c98a4b',0,-.02,0),rot(mesh(G('bh',()=>new T3.TorusGeometry(.16,.018,8,24,Math.PI)),'#a86c32',0,.06,0)),sph(.07,'#d8352c',.06,.08,.03),sph(.07,'#f2a81d',-.06,.08,-.02),sph(.06,'#2fa566',0,.09,.08)),
  flower:()=>{const g=grp(cap(.014,.26,'#2fa566',0,-.02,0),sph(.05,'#ffd23f',0,.17,.02));for(let i=0;i<6;i++)g.add(sph(.045,'#ef5da8',Math.cos(i*1.047)*.075,.17+Math.sin(i*1.047)*.075,0));return g},
  gift:()=>grp(box(.28,.24,.28,'#7b4fd0',0,0,0,.03),box(.29,.25,.06,'#ffd23f',0,0,0,.01),box(.06,.25,.29,'#ffd23f',0,0,0,.01),sph(.05,'#ffd23f',-.05,.15,0),sph(.05,'#ffd23f',.05,.15,0)),
  pencil:()=>grp(cyl(.03,.03,.28,'#d8352c',0,.05,0),mesh(G('pt',()=>new T3.ConeGeometry(.03,.07,16)),'#f6d9ae',0,.225,0),cyl(.031,.031,.04,'#f3a6b4',0,-.1,0)),
  apple:()=>grp(sph(.11,'#d8352c',0,0,0,1,.92,1),cap(.01,.05,'#6b3f22',0,.12,0),sph(.035,'#2fa566',.04,.13,0,1.4,.4,.8)),
  letter:()=>grp(box(.3,.2,.025,'#ffffff',0,.03,0,.01),box(.05,.06,.03,'#d8352c',.1,.08,0,.005),box(.12,.015,.03,'#8d97b5',-.04,.02,0,.004)),
  cake:()=>grp(cyl(.17,.17,.12,'#b9713c',0,0,0),cyl(.175,.172,.05,'#ffe9f1',0,.08,0),sph(.035,'#d8352c',0,.12,0)),
  umbrella:()=>{const g=grp(cyl(.014,.014,.95,'#3b4058',0,.35,0));const t=dome(.52,0,1.2,'#7b4fd0');t.scale.y=.62;t.position.y=.5;g.add(t);return g},
  bucket:()=>grp(cyl(.15,.11,.2,'#2f7fe0',0,0,0),rot(mesh(G('bh2',()=>new T3.TorusGeometry(.13,.012,8,24,Math.PI)),'#e9edf5',0,.09,0)))
};
/* ---------- תפאורה ---------- */
const LEAF='#4fb04a';
function tree(x,z,s=1){const g=grp(cyl(.16,.24,2.1,'#96602f',0,1.05,0),rot(cap(.09,1,'#96602f',.5,1.83,.12),0,0,-1.45),sph(.8,LEAF,-.2,2.75,-.1),sph(.62,'#5dc057',-.8,2.4,.05),sph(.6,'#45a243',.45,2.75,-.3),sph(.5,'#5dc057',-.15,3.3,-.05),sph(.17,LEAF,1.12,1.95,.05));for(const p of[[-.5,2.6,.68],[-.95,2.25,.6],[.05,2.9,.72]])g.add(sph(.08,'#d8352c',...p));return at(g,x,0,z,0,s)}
const fir=(x,z,s)=>{const g=grp(cyl(.1,.14,.5,'#7d4f25',0,.25,0));[[.75,1,.9],[.6,.9,1.45],[.42,.8,2]].forEach(([r,h,y],i)=>g.add(mesh(G('fir'+r,()=>new T3.ConeGeometry(r,h,24)),['#2f8f55','#35a062','#3fb070'][i],0,y,0)));return at(g,x,0,z,0,s)};
function bench(x,z){const g=grp();for(const y of[0,1])g.add(box(1.7,.07,.17,'#d98f45',0,.43,-.1+y*.2,.03),box(1.7,.15,.06,'#d98f45',0,.68+y*.2,-.25,.03));for(const s of[-.7,.7])g.add(box(.09,.42,.42,'#3b4058',s,.21,0,.03),box(.08,.6,.07,'#3b4058',s,.68,-.29,.03));return at(g,x,0,z)}
function house(x,z,c,rf,s=1){const g=grp(box(2,1.7,1.4,c,0,.85,0,.06),box(.5,.95,.08,'#8a4b2a',-.45,.5,.7,.03),sph(.04,'#ffd23f',-.3,.5,.76));for(const X of[.25,.72])g.add(box(.38,.42,.08,'#fff',X,1.05,.69,.03),box(.3,.34,.1,'#ffe9a8',X,1.05,.69,.02));const r=mesh(G('roof',()=>{const q=new T3.Shape();q.moveTo(-1.2,0);q.lineTo(0,.95);q.lineTo(1.2,0);q.closePath();const e=new T3.ExtrudeGeometry(q,{depth:1.6,bevelEnabled:true,bevelSize:.05,bevelThickness:.05});e.translate(0,0,-.8);return e}),rf,0,1.7,0);g.add(r,box(.24,.5,.24,'#b5523a',.6,2.3,-.2,.03));return at(g,x,0,z,0,s)}
const flower=(x,z,c)=>{const g=ITEM3.flower();g.traverse(o=>{if(o.isMesh&&o.material===M('#ef5da8'))o.material=M(c)});return at(g,x,.16,z,0,1.1)};
const cloud=(x,y,z,s)=>{const c=M('#ffffff',{emissive:'#8fa3c8',emissiveIntensity:.6});return at(grp(sph(.5,c,0,0,0),sph(.38,c,.5,-.08,0),sph(.36,c,-.5,-.1,0)),x,y,z,0,s)};
function shelf(x,z,w,h,seed,cols,back='#a86c32'){const g=grp(box(w,h,.36,back,0,h/2,0,.04)),n=Math.round(h/.55);for(let r=0;r<n;r++){const y=.12+r*(h-.12)/n;g.add(box(w-.14,(h-.12)/n-.07,.1,'#6f431f',0,y+(h-.12)/n/2-.03,.16,.02));let X=-w/2+.14;while(X<w/2-.2){const t=.08+((seed=(seed*9301+49297)%233280)/233280)*.06,H=.28+(seed%97)/97*.1;if(cols==='shop')g.add((seed%3?cyl(.07,.07,.22,['#d8352c','#f2a81d','#2f7fe0','#2fa566'][seed%4],X+.03,y+.14,.24):box(.13,.24,.1,['#7b4fd0','#ef5da8','#ffd23f'][seed%3],X+.03,y+.15,.24,.02))),X+=.21;else g.add(box(t,H,.2,cols[seed%cols.length],X+t/2,y+H/2,.24,.015)),X+=t+.012}}return at(g,x,0,z)}
function win(x,y,z,sky){return at(grp(box(1.5,1.25,.1,'#ffffff',0,0,0,.04),mesh(G('pane',()=>new T3.PlaneGeometry(1.3,1.05)),new T3.MeshBasicMaterial({color:sky}),0,0,.056),box(.06,1.1,.06,'#ffffff',0,0,.06,.02),box(1.35,.06,.06,'#ffffff',0,0,.06,.02),box(1.7,.08,.24,'#ffffff',0,-.66,.08,.03)),x,y,z)}
const tableM=(x,z,w,c)=>{const g=grp(box(w,.09,.9,c,0,.72,0,.04));for(const a of[-1,1])for(const b of[-1,1])g.add(cyl(.05,.04,.7,c,a*(w/2-.14),.35,b*.32));return at(g,x,0,z)};
const rock=(x,z,s)=>{const g=grp(sph(.62,'#9aa3b5',0,.12,0,1.15,.62,.85),sph(.4,'#b0b8c8',.45,.08,.1,1.1,.6,.9));return at(g,x,0,z,0,s)};
const SKY={morning:['#8fd0f7','#fff0d6','#fff3df',2.5],noon:['#5fb9f2','#dff3ff','#ffffff',2.8],evening:['#6f6bc0','#ffb27a','#ffc79a',2],night:['#141d4d','#3a4a94','#a9bcff',.95],cloudy:['#93a9c2','#dbe4ee','#eef2f8',1.7],rain:['#7d93ad','#c3d0dc','#dfe8f3',1.5]};
function makeSet(pid,time){
  const g=grp(),P=PLACES[pid],sk=P.sky?[...P.sky,'#dfe3ff',1.7]:SKY[time],night=time==='night',cv=document.createElement('canvas');cv.width=4;cv.height=128;const c=cv.getContext('2d'),gr=c.createLinearGradient(0,0,0,128);gr.addColorStop(0,sk[0]);gr.addColorStop(1,sk[1]);c.fillStyle=gr;c.fillRect(0,0,4,128);const bg=new T3.CanvasTexture(cv);bg.colorSpace=T3.SRGBColorSpace;
  const plane=(w,d,col,x,y,z)=>{const m=mesh(new T3.PlaneGeometry(w,d),M(col,{roughness:.85}),x,y,z);m.rotation.x=-Math.PI/2;m.castShadow=false;g.add(m);return m};
  if(PLX[pid]&&makeSet.extra)PLX[pid](g);
  if(P.out){
    const roadP=pid==='street'||pid==='schoolst'||P.road,gc={...GCX,garden:'#7ed069',play:'#7ed069',field:'#7ed069',yard:'#7ed069',schoolst:'#bfe0a8',street:'#bfe0a8',sea:'#f7dca2',forest:'#6cbf62'}[pid];plane(60,30,gc,0,0,0);
    if(pid==='sea'){plane(60,14,'#3aa8dd',0,.02,-10.4);plane(60,.5,'#ffffff',0,.025,-3.4)}
    else if(!P.flat)for(const [x,z,s,q] of[[-9,-13,5,'#8fd47c'],[2,-15,7,'#79c56b'],[11,-13,5,'#8fd47c']])g.add(sph(1,q,x,-1.2,z,s*1.3,s*.75,s*.5));
    if(roadP){plane(60,2.1,'#7a8398',0,.012,-1.45);for(let i=-9;i<10;i++)g.add(box(.7,.02,.09,'#ffffff',i*1.5,.02,-1.45,.008));plane(60,3.1,'#dfe4ee',0,.01,1.15);g.add(box(60,.09,.12,'#ffffff',0,.03,-.36,.03),...(pid==='street'?[house(-1.1,-4.1,'#ffd98a','#d8583c'),house(-4,-4.6,'#a9d3ff','#3f6fc4',1.05),house(5.7,-4.8,'#ffc4b0','#7a5ac0',1.05)]:[]));
      g.add(cyl(.04,.05,1.9,'#3b4058',3.6,.95,-.55),box(.62,.44,.07,'#2b6fc9',3.6,1.85,-.55,.05),box(.34,.2,.09,'#ffffff',3.6,1.87,-.55,.04))}
    else if(pid==='garden'||pid==='forest'||pid==='play')plane(60,1.5,'#efd9a8',0,.012,-1.45);
    if(pid==='garden'){for(let i=0;i<17;i++)if(Math.abs(-8+i-(-3.6))>.8)g.add(box(.16,.75,.07,'#ffffff',-8+i,.38,-3.5,.03),box(.16,.75,.07,'#ffffff',-7.5+i,.38,-3.5,.03));g.add(box(17,.08,.06,'#ffffff',0,.5,-3.54,.02),box(1.1,1,.1,'#e4572e',-3.6,.5,-3.45,.04),box(.14,1.3,.14,'#ffffff',-4.25,.65,-3.45,.04),box(.14,1.3,.14,'#ffffff',-2.95,.65,-3.45,.04));['#ef5da8','#ffd23f','#7b4fd0','#e4572e','#ffffff','#ef5da8'].forEach((q,i)=>g.add(flower(-.75+i*.36,-2.85-(i%2)*.25,q)))}
    if(pid==='forest'){[[-5,-4,1.2],[-3.6,-5.2,1.4],[-.8,-4.8,1.25],[.9,-5.4,1.5],[4.9,-4.2,1.3],[6.4,-5,1.5],[-6.8,-5,1.5]].forEach(a=>g.add(fir(...a)));const t=mesh(G('tent',()=>new T3.ConeGeometry(1.1,1.5,4)),'#f2a81d',-2.6,.75,-3.1);t.rotation.y=.78;g.add(t,box(.4,.7,.05,'#7a3d12',-2.6,.35,-2.42,.02))}
    if(P.spots.tree)g.add(tree(2.6-.55,-3.05));
    if(P.spots.bench)g.add(bench(P.spots.bench.x,P.spots.bench.z));if(P.spots.rock)g.add(rock(P.spots.rock.x,P.spots.rock.z,1));
    if(pid==='sea'){const b=grp();b.add(sph(1,'#d8352c',0,.45,0,1.25,.5,.55),sph(1,'#8a5a33',0,.6,0,1.12,.3,.45),box(2.3,.08,.9,'#ffffff',0,.58,0,.03));g.add(at(b,-2.6,0,-2.7));for(const [x,h] of[[-.35,.45],[.35,.45],[0,.7]])g.add(cyl(.17,.2,h,'#eec47c',.3+x,h/2,-1.2),mesh(G('cc',()=>new T3.ConeGeometry(.2,.22,20)),'#e2ae5c',.3+x,h+.11,-1.2));
      const q=grp(rot(cyl(.1,.16,2.4,'#b07a42',.12,1.2,0),0,0,-.08));for(let i=0;i<7;i++){const a=i*.9;q.add(rot(sph(.6,'#3fa45a',.2+Math.cos(a)*.5,2.38,Math.sin(a)*.5,1,.13,.32),0,-a,-.35))}g.add(at(q,3.6,0,-3))}
    if(night){const n=new Float32Array(360);for(let i=0;i<120;i++){n[i*3]=(Math.sin(i*91.7)*.5)*40;n[i*3+1]=3+Math.abs(Math.sin(i*37.1))*11;n[i*3+2]=-18}const b=new T3.BufferGeometry();b.setAttribute('position',new T3.BufferAttribute(n,3));g.add(new T3.Points(b,new T3.PointsMaterial({color:'#fff',size:.13})),mesh(G('moon',()=>new T3.SphereGeometry(.9,24,18)),new T3.MeshBasicMaterial({color:'#fff3c4'}),-4.6,6.4,-16))}
    else if(pid!=='space'&&pid!=='plain')g.add(cloud(-4.5,5,-12,1.5),cloud(3.2,5.8,-13,1.8),cloud(8,4.8,-12,1.2));
    if(false){const n=new Float32Array(900);for(let i=0;i<300;i++){n[i*3]=(Math.random()-.5)*14;n[i*3+1]=Math.random()*7;n[i*3+2]=-5+Math.random()*7}const b=new T3.BufferGeometry();b.setAttribute('position',new T3.BufferAttribute(n,3));const p=new T3.Points(b,new T3.PointsMaterial({color:'#e8f6ff',size:.07,transparent:true,opacity:.85}));g.add(p);g.rain=p}
  }else{
    const [wall,fl,skirt]={home:['#ffe2b8','#d9a066','#ffffff'],school:['#d3ecff','#e3c08c','#ffffff'],shop:['#fff0c9','#e6ebf4','#2fa566'],...INX,beit:['#f3e3cb','#b9834a','#8a5a33'],shul:['#eef2fb','#c79a63','#8a5a33']}[pid];
    plane(30,14,fl,0,0,2);const w=mesh(new T3.PlaneGeometry(30,9),M(wall,{roughness:.9}),0,4.5,-3.5);g.add(w,box(30,.2,.08,skirt,0,.1,-3.44,.02));for(let i=-9;i<10;i++)plane(.02,14,'#8a5a33',i*1.2,.004,2).material=M('#8a5a33',{transparent:true,opacity:.16});
    const lit=night?'#ffe9b0':sk[0],panel=night||time==='evening'?sk[0]:sk[1];
    if(pid==='home'){const s=grp(box(2.1,.4,.85,'#e4572e',0,.3,0,.12),box(2.1,.7,.26,'#e4572e',0,.72,-.34,.12),box(.26,.6,.88,'#cf4722',-1.05,.42,0,.1),box(.26,.6,.88,'#cf4722',1.05,.42,0,.1),rot(box(.42,.42,.14,'#ffd23f',-.65,.75,-.12,.06),-.25));g.add(at(s,-2.3,0,-1.8),tableM(1.2,-1.7,1.6,'#c98a4b'),at(ITEM3.cake(),1.2,.86,-1.7,0,1.2),win(-.2,2,-3.42,panel),shelf(3.1,-3.2,1.7,2.3,7,['#7a2f3c','#23408f','#2f6b4f','#5b3620','#e5ae45']));const r=mesh(new T3.CircleGeometry(1.7,40),M('#8fb8ff',{roughness:.95}),0,.012,.7);r.rotation.x=-Math.PI/2;r.castShadow=false;g.add(r,cyl(.03,.03,1.5,'#3b4058',-3.95,.75,-2.4),cyl(.18,.34,.36,'#ffe9a8',-3.95,1.6,-2.4))}
    if(pid==='school'){g.add(box(3.4,1.5,.1,'#ffffff',.4,1.85,-3.44,.05),box(3.2,1.3,.12,'#2f7d5d',.4,1.85,-3.43,.03),tableM(-2.1,-1.6,1.4,'#e0a458'),at(ITEM3.book(),-2.3,.86,-1.5),box(1.05,2.1,.1,'#c9763a',3.7,1.05,-3.43,.05),sph(.06,'#ffd23f',3.35,1.05,-3.34),win(-3.4,2.1,-3.42,panel));const q=document.createElement('canvas');q.width=512;q.height=208;const a=q.getContext('2d');a.fillStyle='#fff';a.font='700 92px Fredoka,Assistant,Arial';a.textAlign='center';a.direction='rtl';a.fillText('א ב ג ד ה',256,132);const t=new T3.CanvasTexture(q);t.colorSpace=T3.SRGBColorSpace;const b=new T3.Mesh(new T3.PlaneGeometry(3,1.22),new T3.MeshBasicMaterial({map:t,transparent:true}));b.position.set(.4,1.85,-3.36);g.add(b);g.add(at(grp(box(.56,.08,.52,'#2f7fe0',0,.42,0,.03),box(.56,.5,.07,'#2f7fe0',0,.8,-.24,.03),...[-1,1].flatMap(x=>[-1,1].map(z=>cyl(.03,.03,.4,'#3b4058',x*.22,.2,z*.2)))),1.5,0,-1))}
    if(pid==='shop'){g.add(box(2.3,.95,.75,'#2fa566',-2.2,.48,-1.8,.07),box(2.4,.08,.85,'#fff',-2.2,.98,-1.8,.03),box(.46,.32,.4,'#3b4058',-2.7,1.17,-1.8,.05),box(.36,.12,.05,'#bfe6ff',-2.7,1.2,-1.58,.02),shelf(.6,-3.2,3,2.4,11,'shop','#ffffff'));[['#d8352c',2.45],['#f2a81d',3.35]].forEach(([q,x])=>{g.add(rot(box(.82,.4,.7,'#c98a4b',x,.5,-1.9,.04),.18));for(let i=0;i<9;i++)g.add(sph(.12,q,x-.24+(i%3)*.24,.74-Math.floor(i/3)*.035,-2.1+Math.floor(i/3)*.2))});for(const x of[2.45,3.35])g.add(box(.8,.32,.6,'#a86c32',x,.16,-1.9,.03));for(let i=0;i<14;i++)g.add(box(.62,.3,.5,i%2?'#ffffff':'#2fa566',-4.1+i*.62,3.1,-3.2,.08))}
    if(pid==='beit'){const cs=['#7a2f3c','#4a2d1c','#23305e','#2f4f3f','#8a5a33'];g.add(shelf(-2.35,-3.2,2.05,2.7,3,cs),shelf(-.25,-3.2,2.05,2.7,23,cs),tableM(1.6,-1.75,2,'#96602f'),bench(1.6,-1),win(2.6,2,-3.42,panel),at(ITEM3.book(),1.4,.88,-1.7,.3),at(ITEM3.book(),2,.88,-1.8,-.3));g.add(at(grp(box(.5,1.05,.1,'#96602f',0,.52,0,.03),box(.6,.08,.5,'#7d4f25',0,.04,0,.03),rot(box(.66,.06,.52,'#96602f',0,1.1,.06,.02),.45),rot(box(.4,.05,.3,'#fffaf0',0,1.17,.06,.02),.45)),-3,0,-1.5));g.add(cyl(.02,.02,1,'#e5ae45',.7,3.9,-1.6),sph(.2,'#ffe9a8',.7,3.3,-1.6))}
  }
  return{g,bg,sk,P}}

/* חפצים ותפאורה נוספים לסרטים */
Object.assign(ITEM3,{
  hammer:()=>grp(cap(.022,.3,'#c98a4b',0,.08,0),box(.2,.09,.09,'#8d97b5',0,.27,0,.02)),
  rope:()=>grp(...[0,1,2].map(i=>rot(mesh(G('rp'+i,()=>new T3.TorusGeometry(.12-i*.012,.022,8,24)),'#d9b06a',0,i*.035-.03,0),Math.PI/2))),
  phone:()=>grp(box(.1,.2,.035,'#20263c',0,.02,0,.015),box(.08,.15,.04,'#9fdcff',0,.03,0,.01)),
  can:()=>grp(cyl(.13,.15,.24,'#2f7fe0',0,0,0),rot(cap(.024,.24,'#2f7fe0',0,.05,.2),.9),cyl(.06,.04,.05,'#8fc4ff',0,.15,.31),rot(mesh(G('ch',()=>new T3.TorusGeometry(.09,.016,8,20,Math.PI)),'#1c5fb5',0,.1,-.08),0,Math.PI/2,0)),
  shirt:()=>grp(box(.3,.3,.07,'#e4572e',0,0,0,.03),box(.56,.11,.07,'#e4572e',0,.09,0,.03),box(.31,.04,.08,'#ffd23f',0,-.04,0,.01)),
  strawhat:()=>grp(cyl(.26,.26,.025,'#f0c45c',0,0,0),cyl(.12,.15,.13,'#f0c45c',0,.07,0),cyl(.152,.153,.03,'#d8352c',0,.03,0)),
  bread:()=>grp(...[0,1,2,3].map(i=>rot(sph(.085,i%2?'#d98f45':'#c9762e',(i-1.5)*.1,0,0,1.15,.8,1),0,0,i%2?.5:-.5))),
  cup:()=>grp(cyl(.075,.06,.15,'#a9d3ff',0,.03,0),cyl(.066,.066,.01,'#4aa8ef',0,.1,0)),
  broom:()=>grp(cap(.02,.95,'#c98a4b',0,.2,0),box(.26,.1,.09,'#d8352c',0,-.3,0,.02),box(.28,.16,.08,'#f0c45c',0,-.42,0,.02)),
  balloon:()=>grp(cyl(.005,.005,.6,'#ffffff',0,.3,0),sph(.2,'#e8453c',0,.78,0,1,1.18,1),mesh(G('bln',()=>new T3.ConeGeometry(.035,.06,12)),'#e8453c',0,.55,0)),
  bag:()=>grp(box(.3,.32,.16,'#2f7fe0',0,-.02,0,.06),box(.22,.14,.06,'#ffd23f',0,-.07,.09,.03),rot(mesh(G('bgh',()=>new T3.TorusGeometry(.06,.014,8,18,Math.PI)),'#1c5fb5',0,.15,0),0)),
  box:()=>grp(box(.36,.28,.3,'#c98a4b',0,0,0,.02),box(.37,.05,.31,'#f0dcb4',0,.03,0,.01),box(.06,.285,.31,'#f0dcb4',0,0,0,.01)),
  chain:()=>{const g=grp();for(let i=0;i<7;i++)g.add(rot(mesh(G('lk',()=>new T3.TorusGeometry(.05,.014,8,18)),['#e4572e','#ffd23f','#2f7fe0','#2fa566'][i%4],(i-3)*.075,-.02*Math.pow(i-3,2)*-.4,0),0,i%2?1.2:0,0));return g}
});
const P3={
  ladder(h=2.5){const g=grp();for(const q of[-.24,.24])g.add(cap(.035,h,'#e9edf5',q,h/2,0));for(let i=0;i<h/.31;i++)g.add(rot(cap(.026,.42,'#e9edf5',0,.2+i*.31,0),0,0,Math.PI/2));return g},
  bag:c=>at(grp(box(.36,.38,.2,c,0,0,0,.08),box(.28,.17,.08,'#ffd23f',0,-.06,-.12,.03),box(.36,.12,.21,'#ffffff',0,.1,-.005,.04)),0,.24,-.29),
  bird(c='#2f7fe0'){const g=grp(sph(.13,c,0,0,0,1,.9,1.25),sph(.1,c,0,.12,.12),mesh(G('bk',()=>new T3.ConeGeometry(.035,.1,12)),'#f2a81d',0,.11,.24),sph(.07,'#ffffff',0,-.05,.08,1,.8,1),box(.1,.02,.16,c,0,.02,-.2,.008));g.children[2].rotation.x=Math.PI/2;for(const s of[-1,1])g.add(sph(.017,'#1b1e2a',s*.055,.15,.2));g.W=[-1,1].map(s=>{const w=grp(sph(.13,'#8fc4ff',s*.12,0,0,1.1,.16,.75));w.position.set(s*.08,.04,-.02);g.add(w);return w});g.leg=grp(cap(.01,.06,'#f2a81d',-.04,-.15,0),cap(.01,.06,'#f2a81d',.04,-.15,0));g.add(g.leg);return g},
  fly(){const g=grp(cap(.02,.14,'#3b2a55',0,0,0));g.tilt=1;g.scale.setScalar(1.25);g.children[0].rotation.x=Math.PI/2;g.W=[-1,1].map(s=>{const w=grp(sph(.12,'#ef5da8',s*.12,0,.05,1,.1,.8),sph(.08,'#ffd23f',s*.1,0,-.08,1,.12,.8));g.add(w);return w});return g},
  heart(c='#e8384f'){return mesh(G('heart',()=>{const s=new T3.Shape();s.moveTo(0,-.16);s.bezierCurveTo(-.28,.03,-.16,.22,0,.09);s.bezierCurveTo(.16,.22,.28,.03,0,-.16);const e=new T3.ExtrudeGeometry(s,{depth:.05,bevelEnabled:true,bevelSize:.025,bevelThickness:.03,bevelSegments:4,curveSegments:14});e.translate(0,0,-.025);return e}),c)},
  excl:()=>grp(at(cyl(.075,.04,.3,'#e4572e',0,0,0),0,.16,0),sph(.06,'#e4572e',0,-.08,0)),
  quest:()=>grp(rot(mesh(G('qm',()=>new T3.TorusGeometry(.12,.042,10,24,Math.PI*1.4)),'#2f7fe0',0,.24,0),0,0,-Math.PI*.45),cap(.042,.07,'#2f7fe0',0,.07,0),sph(.055,'#2f7fe0',0,-.09,0)),
  puddle(x,z,s){const m=mesh(new T3.CircleGeometry(1,36),M('#8fc6ea',{roughness:.08}),x,.022,z);m.rotation.x=-Math.PI/2;m.scale.set(s,s*.45,1);m.castShadow=false;return m},
  rainbow(){const g=grp();['#e8453c','#f2a81d','#ffe14d','#4fb04a','#3f8fe8','#7b4fd0'].forEach((c,i)=>g.add(new T3.Mesh(new T3.TorusGeometry(6.2-i*.33,.17,10,60,Math.PI),new T3.MeshBasicMaterial({color:c,transparent:true,opacity:.9}))));return at(g,0,-.4,-12)},
  school(x,z,s=1){const g=grp(box(4.6,2.3,1.6,'#ffe3b3',0,1.15,0,.08),box(4.9,.2,1.8,'#d8583c',0,2.36,0,.06),box(1.5,3,1.75,'#fff2d6',0,1.5,.05,.08),box(1.75,.2,1.95,'#d8583c',0,3.05,.05,.06),box(.8,1.25,.1,'#2f7fe0',0,.65,.93,.04),sph(.05,'#ffd23f',.26,.65,1),box(2.6,.55,.1,'#2b6fc9',0,2.02,.98,.05));for(const X of[-1.75,-1.05,1.05,1.75])g.add(box(.5,.62,.1,'#fff',X,1.35,.78,.04),box(.4,.52,.12,'#a9dcff',X,1.35,.78,.03));g.add(at(txt('בית ספר',512,110,'#ffffff',88),0,2.02,1.045,0,1));return at(g,x,0,z,0,s)},
  scarecrow(){const g=grp(),pole=grp(cap(.05,1.7,'#96602f',0,.85,0),rot(cap(.04,1.05,'#96602f',0,1.15,0),0,0,Math.PI/2)),shirt=grp(box(.46,.6,.24,'#e4572e',0,.95,0,.09),rot(cap(.1,.72,'#e4572e',0,1.15,0),0,0,Math.PI/2),box(.48,.07,.25,'#ffd23f',0,.8,0,.02),box(.16,.16,.03,'#2f7fe0',.1,.98,.12,.02)),head=grp(sph(.22,'#f3dca2',0,1.58,0)),hat=grp(cyl(.4,.4,.03,'#f0c45c',0,1.72,0),cyl(.17,.23,.2,'#f0c45c',0,1.83,0),cyl(.232,.235,.05,'#d8352c',0,1.76,0));for(const s of[-1,1]){head.add(sph(.03,'#231a1c',s*.075,1.61,.2));for(let i=0;i<4;i++)shirt.add(rot(cap(.012,.14,'#f0c45c',s*(.55+i*.012),1.15+(i-1.5)*.04,0),0,0,s*(1.3+i*.15)))}head.add(rot(mesh(G('smile',()=>new T3.TorusGeometry(.07,.012,8,18,Math.PI)),'#7c2130',0,1.55,.205),0,0,Math.PI));g.add(pole,shirt,head,hat);Object.assign(g,{pole,shirt,head,hat});return g},
  sprout(){return grp(cap(.018,.2,'#3fa045',0,.1,0),rot(sph(.09,'#5dc057',-.08,.2,0,1.2,.25,.7),0,0,-.5),rot(sph(.09,'#5dc057',.08,.22,0,1.2,.25,.7),0,0,.5))},
  sunflower(h=1.7){const g=grp(cap(.035,h,'#3f8a3a',0,h/2,0),rot(sph(.2,'#4fb04a',-.18,h*.4,0,1.1,.16,.6),0,0,-.45),rot(sph(.2,'#4fb04a',.18,h*.55,0,1.1,.16,.6),0,0,.45)),f=grp(sph(.2,'#6b3f22',0,0,.03,1,1,.45));for(let i=0;i<14;i++){const a=i*Math.PI/7;f.add(rot(sph(.12,'#ffc928',Math.cos(a)*.27,Math.sin(a)*.27,0,1.15,.5,.25),0,0,a))}f.position.set(0,h+.12,.08);f.rotation.x=.12;g.add(f);g.f=f;return g},
  soil(){const g=grp(box(15,.16,1.5,'#7a4b2a',0,.05,-1.25,.07));for(const z of[-1.6,-1.25,-.9])g.add(rot(cap(.09,14.6,'#8a5833',0,.1,z),0,0,Math.PI/2));return g},
  fence(z=-3.5){const g=grp();for(let i=0;i<34;i++)g.add(box(.16,.75,.07,'#ffffff',-8.25+i*.5,.38,z,.03));g.add(box(17,.08,.06,'#ffffff',0,.5,z-.04,.02));return g},
  orn(k){const g=grp(cyl(.006,.006,.34,'#8a5a33',0,.17,0));g.add(k==='apple'?sph(.12,'#d8352c',0,-.08,0,1,.92,1):k==='pear'?grp(sph(.1,'#a8c93a',0,-.12,0),sph(.065,'#a8c93a',0,-.01,0)):at(P3.star(),0,-.1,0));if(k!=='star')g.add(sph(.035,'#2fa566',.04,.03,0,1.4,.4,.8));return g},
  star:()=>mesh(G('star',()=>{const s=new T3.Shape();for(let i=0;i<10;i++){const a=Math.PI/2+i*Math.PI/5,r=i%2?.075:.17;s[i?'lineTo':'moveTo'](Math.cos(a)*r,Math.sin(a)*r)}s.closePath();return new T3.ExtrudeGeometry(s,{depth:.04,bevelEnabled:true,bevelSize:.015,bevelThickness:.015})}),'#ffd23f'),
  sukkah(){const g=grp(),w=4.6,d=2.3,H=2.35;g.back=grp(box(w,H-.25,.08,'#fff1cf',0,H/2,-d/2,.03));for(let i=0;i<7;i++)g.back.add(box(.2,H-.27,.09,i%2?'#ffd98a':'#a9d3ff',-w/2+.45+i*.62,H/2,-d/2+.005,.03));g.left=box(.08,H-.25,d,'#ffe3b3',-w/2,H/2,0,.03);g.right=box(.08,H-.25,d,'#ffe3b3',w/2,H/2,0,.03);g.add(g.back,g.left,g.right);g.posts=grp(...[-1,1].flatMap(a=>[-1,1].map(b=>cap(.07,H,'#a86c32',a*w/2,H/2,b*d/2))),box(w+.2,.1,.1,'#a86c32',0,H,d/2,.03),box(w+.2,.1,.1,'#a86c32',0,H,-d/2,.03));g.roof=grp();for(let i=0;i<9;i++)g.roof.add(rot(cap(.035,d+.3,'#96602f',-w/2+.25+i*.52,H+.1,0),Math.PI/2));for(let i=0;i<46;i++){const x=((i*37)%46)/46*w-w/2,z=((i*17)%13)/13*d-d/2;g.roof.add(rot(sph(.24,i%2?'#4fb04a':'#3f9a45',x,H+.2+(i%3)*.05,z,1.25,.28,.5),0,i*1.3,(i%5-2)*.12))}g.add(g.posts,g.roof);g.orn=['apple','star','pear','star','apple'].map((k,i)=>{const o=P3.orn(k);o.position.set(-1.6+i*.8,H-.36,.75);g.add(o);return o});return g},
  feast(){const g=grp(box(3.3,.09,1,'#ffffff',0,.78,0,.03),box(3.32,.42,1.02,'#ffffff',0,.6,0,.04));for(const x of[-.55,.55]){g.add(cyl(.03,.05,.22,'#e5ae45',x,.93,0),cyl(.03,.03,.16,'#fffaf0',x,1.11,0));const f=mesh(G('flm',()=>new T3.SphereGeometry(.04,12,10)),new T3.MeshBasicMaterial({color:'#ffb52e'}),x,1.24,0);f.scale.y=1.7;g.add(f);(g.fl=g.fl||[]).push(f)}g.add(cyl(.24,.16,.08,'#a9d3ff',0,.87,.12));for(let i=0;i<9;i++)g.add(sph(.065,'#7b4fd0',((i%3)-1)*.09,.95+(i>5?.08:0),.12+(Math.floor(i/3)-1)*.08));for(const x of[-1.25,1.25])g.add(rot(cap(.1,.26,'#c9833a',x,.93,.08),0,0,Math.PI/2),cyl(.17,.17,.02,'#dfe9ff',x*.72,.84,.25));return g},
  bowl:()=>grp(cyl(.24,.18,.1,'#2f7fe0',0,.05,0),cyl(.2,.2,.02,'#ffffff',0,.1,0)),
  tag(){const g=grp(box(1.9,1.05,.12,'#ffd23f',0,0,0,.05),box(1.74,.9,.13,'#fff3bf',0,0,0,.04),rot(mesh(G('tg',()=>new T3.TorusGeometry(.13,.035,10,24)),'#8d97b5',0,.6,0),0,.5,0));g.add(at(txt('טלפון:',512,140,'#16214F',110),0,.22,.075,0,.62),at(txt('050-1234567',640,140,'#16214F',104,1),0,-.17,.075,0,.5));return g}
};
function txt(t,w,h,c,px,ltr){const q=document.createElement('canvas');q.width=w;q.height=h;const a=q.getContext('2d');a.fillStyle=c;a.font='600 '+px+'px Fredoka,Rubik,Assistant,Arial';a.textAlign='center';a.textBaseline='middle';a.direction=ltr?'ltr':'rtl';a.fillText(t,w/2,h/2+4);const x=new T3.CanvasTexture(q);x.colorSpace=T3.SRGBColorSpace;return new T3.Mesh(new T3.PlaneGeometry(w/200,h/200),new T3.MeshBasicMaterial({map:x,transparent:true}))}
/* תפאורה למקומות שנבחרים בסטודיו */
const PLX={
  field(g){const s=P3.scarecrow();g.add(P3.fence(),P3.soil(),at(s,2.2,0,-2.2,0,1));for(let i=0;i<9;i++)g.add(at(P3.sprout(),-4+i*.62,.12,i%2?-1.5:-1,0,1.4));for(const[x,z]of[[4.6,-2.6],[5.3,-2.4],[-5.4,-2.7]])g.add(at(P3.sunflower(1.5),x,0,z))},
  yard(g){g.add(P3.fence(-4.2),house(-6.3,-4.6,'#ffd98a','#d8583c',1.3),at(P3.sukkah(),0,0,-1.55),at(P3.feast(),0,0,-1.75),bench(3.4,-.5))},
  schoolst(g){g.add(P3.school(.6,-4.4,1.1),tree(-4.4,-3.6,.9),bench(-3,-.25))},
  play(g){const sl=grp(box(.9,.1,.9,'#ffd23f',0,1.5,0,.03));for(const a of[-1,1])for(const b of[-1,1])sl.add(cap(.05,1.5,'#2f7fe0',a*.4,.8,b*.4));sl.add(rot(box(2.1,.07,.7,'#e4572e',-1.2,.8,0,.03),0,0,.72),rot(box(2.1,.2,.07,'#ffd23f',-1.2,.9,.36,.03),0,0,.72),rot(box(2.1,.2,.07,'#ffd23f',-1.2,.9,-.36,.03),0,0,.72));for(let i=0;i<4;i++)sl.add(rot(cap(.035,.7,'#e9edf5',.52+i*.03,.3+i*.33,0),Math.PI/2));sl.add(rot(mesh(G('rf',()=>new T3.ConeGeometry(.85,.6,4)),'#7b4fd0',0,2.75,0),0,.785,0));for(const a of[-1,1])for(const b of[-1,1])sl.add(cap(.035,.9,'#2f7fe0',a*.4,2,b*.4));g.add(at(sl,3.1,0,-2.7));
    const sw=grp(cap(.06,2.2,'#e4572e',0,2.25,0));sw.children[0].rotation.z=Math.PI/2;for(const a of[-1,1])for(const b of[-1,1])sw.add(rot(cap(.06,2.2,'#2f7fe0',a*1.15,1.12,b*.42),b*.36));for(const a of[-.27,.27])sw.add(cyl(.012,.012,1.62,'#aab2c6',a,1.42,0));sw.add(box(.62,.06,.3,'#ffd23f',0,.6,0,.02));g.add(at(sw,-2.6,0,-1.7));
    const sb=grp(cyl(.95,.95,.03,'#f7dca2',0,.1,0));for(let i=0;i<4;i++)sb.add(rot(box(2.1,.2,.14,['#e4572e','#2f7fe0','#ffd23f','#2fa566'][i],Math.sin(i*Math.PI/2)*1,.1,Math.cos(i*Math.PI/2)*1,.04),0,i*Math.PI/2));sb.add(at(ITEM3.bucket(),.3,.22,.1));g.add(at(sb,.2,0,-2.3,0,.85),P3.fence(-4),bench(-4.6,-.4))},
  shul(g){const a=grp(box(2.2,3,.5,'#96602f',0,1.5,0,.06),box(2.5,.2,.7,'#7d4f25',0,3.05,0,.05),box(2.5,.24,.9,'#7d4f25',0,.12,.1,.05),box(1.5,2,.1,'#2b3f8a',0,1.35,.25,.03),box(.05,2,.12,'#e5ae45',0,1.35,.26,.01),box(1.5,.12,.13,'#e5ae45',0,2.3,.25,.03));for(const s of[-1,1])a.add(cap(.1,2.5,'#c98a4b',s*.95,1.5,.3),sph(.05,'#e5ae45',s*.12,1.35,.34));g.add(at(a,0,0,-3.15));
    g.add(at(grp(box(1.5,.18,1.1,'#7d4f25',0,.09,0,.04),box(1.1,.8,.6,'#96602f',0,.55,0,.05),rot(box(1.2,.07,.75,'#2b3f8a',0,1.02,.03,.03),.25)),-2.6,0,-1.7),bench(2.5,-1),bench(3.4,-2.2),shelf(-4.6,-3.2,1.5,2.4,9,['#7a2f3c','#4a2d1c','#23305e','#2f4f3f','#8a5a33']),shelf(4.7,-3.2,1.4,2.4,31,['#7a2f3c','#4a2d1c','#23305e','#2f4f3f','#8a5a33']));for(const x of[-1.9,1.9])g.add(cyl(.02,.02,1.2,'#e5ae45',x,3.8,-1.8),sph(.2,'#ffe9a8',x,3.1,-1.8));g.add(cyl(.015,.015,.7,'#e5ae45',0,3.2,-2.5),sph(.1,'#ff9a3c',0,2.8,-2.5))}
};

/* "היוצר הצעיר": ציורים, מבנים, חנויות, חפצי יהדות ורקעים */
const EMI={};for(const g in EM)EM[g].forEach((x,i)=>{EMI[x[0]]={g,i,n:x[1],h:x[2],f:x[3],rows:Math.ceil(EM[g].length/8)}});
const emTex={};const emMap=g=>emTex[g]||(emTex[g]=(()=>{const t=new T3.TextureLoader().load('art/em_'+g+'.webp');t.colorSpace=T3.SRGBColorSpace;t.anisotropy=4;return t})());
const emAll=()=>emAll.p||(emAll.p=Promise.race([Promise.all(Object.keys(EM).map(g=>new Promise(ok=>{const t=emMap(g),w=()=>t.image&&t.image.complete&&t.image.width?ok():setTimeout(w,60);w()}))),new Promise(ok=>setTimeout(ok,9000))]));
const emGeo=(e,h)=>{const m=EMI[e],g=new T3.PlaneGeometry(h,h),u=g.attributes.uv,c=m.i%8,r=Math.floor(m.i/8);for(let i=0;i<4;i++)u.setXY(i,(c+u.getX(i))/8,1-(r+1-u.getY(i))/m.rows);g.translate(0,h/2,0);return g};
const emMats={};const emMat=g=>emMats[g]||(emMats[g]=new T3.MeshBasicMaterial({map:emMap(g),transparent:true,alphaTest:.12,side:2}));
const emo3=(e,h)=>{const m=new T3.Mesh(emGeo(e,h||EMI[e].h),emMat(EMI[e].g));m.castShadow=true;m.em=1;return m};
const GCX={hood:'#bfe0a8',shops:'#bfe0a8',city:'#c3ccda',market:'#eadcc0',park:'#7ed069',farm:'#8fd06a',ocean:'#2f9ad6',desert:'#f0cf8e',mount:'#8fcf7a',river:'#7ed069',snow:'#f4f9ff',space:'#9a93b8',plain:'#dbe6fa'};
const INX={kitchen:['#fdeecb','#d9c7a8','#ffffff'],bedroom:['#cfe0ff','#d9a066','#ffffff'],shabbat:['#ffe8c4','#c98f58','#ffffff'],lib:['#e6ecdf','#b9834a','#8a5a33'],hospital:['#dff3f2','#e8eef4','#5bb8b0']};
/* מבנה: שלט עם שם, דלת וחלונות */
const winG=(x,y,z,w=.42,h=.5,c='#a9dcff')=>grp(box(w+.1,h+.1,.08,'#ffffff',x,y,z,.03),box(w,h,.1,c,x,y,z,.02));
const signB=(t,w,y,z,c,h=.5)=>grp(box(w,h,.1,c,0,y,z,.05),at(txt(t,Math.round(w*200),Math.round(h*200),'#ffffff',Math.round(h*200*.62)),0,y,z+.062,0,1));
function bodyB(w,h,d,c,rf,o={}){const g=grp(box(w,h,d,c,0,h/2,0,.08));if(rf==='flat')g.add(box(w+.2,.16,d+.2,o.rc||'#5b6478',0,h+.05,0,.05));else if(rf){const r=mesh(new T3.CylinderGeometry(.01,1,1,4),rf,0,h+.55,0);r.rotation.y=Math.PI/4;const q=grp(r);q.scale.set((w+.35)/1.414,1.1,(d+.35)/1.414);r.position.y=(h+.02)/1.1+.5;g.add(q)}
  const z=d/2,rows=o.rows??1,cols=o.cols||2;for(let r=0;r<rows;r++)for(let i=0;i<cols;i++){const x=(i-(cols-1)/2)*(w/(cols+.15)),y=(o.y0||1.15)+r*(o.dy||.85);if(!o.nodoor&&r===0&&Math.abs(x)<.45)continue;g.add(winG(x,y,z,o.ww,o.wh,o.wc))}if(!o.nodoor)g.add(box(.62,1.05,.1,o.dc||'#8a4b2a',0,.53,z,.04),sph(.04,'#ffd23f',.2,.52,z+.07));return g}
const BLD={
  shul:['בית כנסת',()=>{const g=bodyB(3.4,2.3,1.8,'#fff1d6','flat',{rc:'#b98a4b',cols:4,ww:.4,wh:.8});g.add((()=>{const d=dome(.95,0,1.57,'#3f7fc4');d.position.y=2.4;return d})(),sph(.1,'#ffd23f',0,3.42,0),signB('בית כנסת',2,2.02,.92,'#2b57b0',.42));return g}],
  school:['תלמוד תורה',()=>{const g=bodyB(4,2.4,1.7,'#ffe3b3','flat',{rc:'#d8583c',cols:5,rows:2,y0:.95,dy:.78,wh:.42});g.add(signB('תלמוד תורה',2.2,2.84,.7,'#2b6fc9',.46));return g}],
  yeshiva:['ישיבה',()=>{const g=bodyB(3.8,2.8,1.8,'#f3e3cb','#8a5a33',{cols:5,rows:2,dy:1,wh:.6});g.add(signB('ישיבה',1.5,2.6,.94,'#7a2f3c',.42));return g}],
  house1:['בית קטן',()=>bodyB(2,1.6,1.5,'#ffd98a','#d8583c',{cols:3})],
  house2:['בית עם גינה',()=>{const g=bodyB(2.3,1.8,1.6,'#a9d3ff','#3f6fc4',{cols:3});for(let i=0;i<9;i++)if(i!==4)g.add(box(.12,.5,.06,'#ffffff',-1.8+i*.45,.25,1.5,.02));g.add(box(3.8,.06,.05,'#ffffff',0,.34,1.47,.02),at(flower(0,0,'#ef5da8'),-1.2,.16,1.15),at(flower(0,0,'#ffd23f'),1.2,.16,1.15),at(flower(0,0,'#7b4fd0'),1.6,.16,1.1));return g}],
  apts:['בניין דירות',()=>bodyB(2.8,4.4,1.6,'#ffc4b0','flat',{cols:3,rows:4,dy:.95,y0:1.05})],
  tower:['מגדל משרדים',()=>bodyB(2.2,6,1.7,'#8fb8e6','flat',{cols:3,rows:7,dy:.74,y0:1,wh:.46,wc:'#dff3ff'})],
  hosp:['בית חולים',()=>{const g=bodyB(3.8,3.2,1.7,'#ffffff','flat',{rc:'#5bb8b0',cols:5,rows:3,dy:.8,y0:.95,wh:.42});g.add(box(.9,.26,.1,'#e8453c',0,3.65,.3,.04),box(.26,.9,.1,'#e8453c',0,3.65,.3,.04),signB('בית חולים',1.9,1.42,.95,'#5bb8b0',.38));return g}],
  firest:['תחנת כבאות',()=>{const g=bodyB(3.6,2.3,1.7,'#e4572e','flat',{nodoor:1,cols:4,y0:1.8,wh:.36});for(const x of[-.9,.9]){g.add(box(1.4,1.25,.1,'#f4f7fd',x,.64,.86,.04));for(let i=0;i<4;i++)g.add(box(1.3,.03,.12,'#c3ccda',x,.25+i*.28,.86,.01))}g.add(signB('כבאות',1.5,2.6,.6,'#b52a1c',.42));return g}],
  polst:['תחנת משטרה',()=>{const g=bodyB(3.2,2.4,1.7,'#a9c8f2','flat',{rc:'#1f3a72',cols:5,rows:2,y0:.95,dy:.75,wh:.4});g.add(signB('משטרה',1.6,2.7,.6,'#1f3a72',.44),box(.3,.2,.3,'#3aa0ff',1.2,2.6,.3,.06));return g}],
  library:['ספרייה',()=>{const g=bodyB(3.4,2.3,1.7,'#e6d0ae','#7a5ac0',{cols:5,wh:.8});g.add(signB('ספרייה',1.6,2.02,.9,'#7a5ac0',.4));return g}],
  bank:['בנק',()=>{const g=bodyB(3.2,2.1,1.5,'#eef2fb','flat',{rc:'#c3ccda',cols:1});for(let i=0;i<4;i++)g.add(cyl(.13,.15,1.9,'#ffffff',[-1.4,-.7,.7,1.4][i],.98,.95));g.add(box(3.6,.16,2.5,'#dfe5f0',0,.06,.15,.04),signB('בנק',1.3,2.4,.8,'#2f7d5d',.44));return g}],
  barn:['אסם',()=>{const g=bodyB(2.8,1.9,1.9,'#d8352c','#8a4b2a',{nodoor:1,cols:1,y0:1.62,ww:.4,wh:.3});g.add(box(1.3,1.3,.1,'#ffffff',0,.66,.95,.03),box(1.16,1.18,.12,'#b52a1c',0,.64,.95,.02),rot(box(1.55,.1,.14,'#ffffff',0,.64,.96,.02),0,0,.79),rot(box(1.55,.1,.14,'#ffffff',0,.64,.96,.02),0,0,-.79));return g}],
  mill:['טחנת רוח',()=>{const g=grp(cyl(.55,.95,2.8,'#fff3df',0,1.4,0),mesh(new T3.ConeGeometry(.72,.75,24),'#d8583c',0,3.15,0),box(.5,.9,.1,'#8a4b2a',0,.46,.88,.03),winG(0,1.8,.7,.3,.36)),w=grp(sph(.14,'#8a5a33',0,0,.06));for(let i=0;i<4;i++)w.add(rot(grp(box(.1,1.5,.05,'#8a5a33',0,.8,0,.02),box(.42,1.15,.03,'#ffffff',.2,.95,0,.01)),0,0,i*Math.PI/2));w.position.set(0,2.7,.82);g.add(w);g.spin=w;return g}],
  light:['מגדלור',()=>{const g=grp();for(let i=0;i<5;i++)g.add(cyl(.62-i*.07,.69-i*.07,.8,i%2?'#ffffff':'#e4572e',0,.4+i*.8,0));g.add(cyl(.5,.5,.1,'#3b4058',0,4.05,0),cyl(.27,.27,.5,'#ffe9a8',0,4.33,0),mesh(new T3.ConeGeometry(.42,.45,24),'#e4572e',0,4.8,0),box(.4,.75,.1,'#8a4b2a',0,.38,.66,.03));return g}],
  mall:['מרכז קניות',()=>{const g=bodyB(4.6,2.6,1.8,'#d7c9f5','flat',{rc:'#7b4fd0',cols:7,rows:2,dy:.95,y0:.95,wh:.6,ww:.44,wc:'#dff3ff'});g.add(signB('מרכז קניות',2.6,2.95,.6,'#7b4fd0',.5));return g}],
  garage:['מוסך',()=>{const g=bodyB(3,2,1.8,'#c3ccda','flat',{nodoor:1,cols:1,rows:0});g.add(box(2,1.35,.1,'#3b4058',0,.68,.9,.03));for(let i=0;i<5;i++)g.add(box(1.9,.03,.12,'#6d7690',0,.2+i*.25,.9,.01));g.add(signB('מוסך',1.4,1.72,.94,'#ff8a1f',.4));return g}],
  station:['תחנת רכבת',()=>{const g=bodyB(4,2,1.6,'#f0c9a0','#4a5fa8',{cols:5,wh:.6});g.add(signB('תחנת רכבת',2.1,1.78,.84,'#2b3f8a',.4),cyl(.34,.34,.1,'#ffffff',0,2.62,.42));g.children[g.children.length-1].rotation.x=Math.PI/2;return g}]
};
const SHOPL=[['groc','מכולת','#2f9a5a','🥛🍞🧀'],['bakery','מאפייה','#d88a3a','🥖🥨🥯'],['veg','ירקן','#3c9d3c','🍅🥒🍎'],['pizza','פיצרייה','#d1301f','🍕🍕🥤'],['books','חנות ספרים','#5a3a9a','📚📖📕'],['judaica','תשמישי קדושה','#1d4a9a','🕯️📜🕎'],['toys','חנות צעצועים','#ff7a1a','🧸⚽🪁'],['shoes','חנות נעליים','#6b3e1e','👞👟🥾'],['clothes','חנות בגדים','#3a6aa8','👔🧥🎩'],['barber','מספרה','#c8102e','✂️💈🪒'],['pharm','בית מרקחת','#12a46b','💊🩹🧴'],['flowers','חנות פרחים','#e63e8b','🌷🌻🌹'],['sweets','חנות ממתקים','#d44fd0','🍭🍬🍫'],['elec','חנות חשמל','#2f3f6e','💡🔌📻'],['cake','קונדיטוריה','#f08ab0','🎂🍰🧁'],['fishs','חנות דגים','#1c7fb6','🐟🦐🐠'],['icecr','גלידרייה','#5ac8e8','🍦🍨🍧'],['bikes','חנות אופניים','#3a8a3a','🚲🛴🪖'],['glasses','אופטיקה','#4a4f5e','👓🕶️👓'],['hard','כלי עבודה','#c88a1a','🔨🔧🪚'],['post','סניף דואר','#c8102e','✉️📮📦'],['meat','אטליז','#8a1c3a','🍗🥩🍖']];
const emSplit=s=>s.match(/[\u{1F000}-\u{1FFFF}\u2600-\u27BF]\uFE0F?/gu)||[];
function shop3(x){const g=grp(box(3,2.7,1.5,'#fff6e6',0,1.35,0,.08),box(3.2,.16,1.7,x[2],0,2.75,0,.05),signB(x[1],2.7,2.32,.78,x[2],.52),box(1.75,1.05,.08,'#ffffff',-.5,.98,.75,.04),box(1.62,.92,.1,'#cfeaff',-.5,.98,.75,.03),box(.66,1.4,.1,x[2],.95,.72,.75,.04),box(.44,.6,.12,'#cfeaff',.95,1,.75,.03),sph(.04,'#ffd23f',.74,.62,.83));for(let i=0;i<8;i++)g.add(rot(box(.385,.05,.6,i%2?'#ffffff':x[2],-1.35+i*.385,1.86,1.02,.02),.42));emSplit(x[3]).forEach((e,i)=>{if(EMI[e])g.add(at(emo3(e,.44),-1.05+i*.55,.62,.84))});return g}
SHOPL.forEach(x=>{BLD[x[0]]=[x[1],()=>shop3(x),1]});
/* יהדות ובית */
const flame=(x,y,z,s=1)=>{const f=mesh(G('flm3',()=>new T3.SphereGeometry(.05,12,10)),new T3.MeshBasicMaterial({color:'#ffb52e'}),x,y,z);f.scale.set(s,1.8*s,s);return f};
const GOLD='#e5ae45',WOOD='#96602f',SIL='#cfd6e4',bookJ=(c,t)=>()=>grp(box(.5,.66,.16,c,0,.34,0,.03),box(.44,.6,.1,'#fffaf0',.04,.34,0,.02),box(.52,.68,.03,c,0,.34,.075,.012),at(txt(t,200,80,'#ffe28a',58),.02,.42,.094,0,.45));
const JEW={
  sefer:['ספר קודש',bookJ('#7a2f3c','ספר')],siddur:['סידור',bookJ('#23408f','סידור')],
  torah:['ספר תורה',()=>{const g=grp();for(const s of[-1,1])g.add(cyl(.17,.17,.95,'#2b3f8a',s*.16,.75,0),cyl(.04,.04,1.6,'#a86c32',s*.16,.75,0),sph(.09,GOLD,s*.16,1.58,0),cyl(.2,.2,.04,'#a86c32',s*.16,.24,0));g.add(box(.36,.93,.33,'#2b3f8a',0,.75,0,.04),box(.4,.05,.36,GOLD,0,.95,0,.02),box(.4,.05,.36,GOLD,0,.45,0,.02),at(txt('תורה',240,110,'#ffe28a',84),0,.7,.172,0,.3));return g}],
  shofar:['שופר',()=>{const c=new T3.CatmullRomCurve3([[-.45,.15],[-.2,.12],[.1,.2],[.32,.42],[.42,.72]].map(p=>new T3.Vector3(p[0],p[1],0))),g=grp();for(let i=0;i<26;i++){const p=c.getPoint(i/25);g.add(sph(.045+i*.0042,i%2?'#d9b57a':'#e2c28a',p.x,p.y,0))}return g}],
  cup:['גביע קידוש',()=>grp(cyl(.2,.13,.34,SIL,0,.55,0),cyl(.18,.18,.02,'#7a1c3a',0,.715,0),cyl(.035,.035,.24,SIL,0,.28,0),sph(.06,SIL,0,.28,0),cyl(.16,.19,.06,SIL,0,.05,0),cyl(.19,.19,.02,'#aab4c8',0,.02,0))],
  challah:['חלה',()=>grp(...[0,1,2,3,4,5].map(i=>rot(sph(.15,i%2?'#d98f45':'#c9762e',(i-2.5)*.15,.14,i%2?.04:-.04,1.15,.85-Math.abs(i-2.5)*.08,1),0,0,i%2?.5:-.5)))],
  candles:['נרות שבת',()=>grp(...[-1,1].flatMap(s=>[cyl(.13,.16,.05,SIL,s*.2,.03,0),cyl(.035,.05,.32,SIL,s*.2,.2,0),cyl(.08,.05,.07,SIL,s*.2,.38,0),cyl(.04,.04,.28,'#fffaf0',s*.2,.55,0),flame(s*.2,.76,0)]))],
  menorah:['חנוכייה',()=>{const g=grp(cyl(.2,.28,.08,GOLD,0,.04,0),cyl(.04,.05,.85,GOLD,0,.45,0));for(let i=1;i<5;i++)g.add(rot(mesh(new T3.TorusGeometry(i*.15,.026,8,24,Math.PI),GOLD,0,.82,0),0,0,Math.PI));for(let i=-4;i<5;i++)g.add(cyl(.045,.03,.06,GOLD,i*.15,i?.84:.95,0),cyl(.022,.022,.18,['#5db7f5','#ffffff'][Math.abs(i)%2],i*.15,(i?.84:.95)+.11,0),flame(i*.15,(i?.84:.95)+.24,0,.7));return g}],
  dreidel:['סביבון',()=>{const g=grp(box(.36,.36,.36,'#2f7fe0',0,.42,0,.05),rot(mesh(new T3.ConeGeometry(.24,.24,4),'#2f7fe0',0,.13,0),Math.PI,Math.PI/4),cyl(.035,.035,.26,'#1c5fb5',0,.7,0),at(txt('נ',120,120,'#ffffff',110),0,.42,.185,0,.55));return g}],
  matzah:['מצה',()=>{const g=grp(rot(box(.7,.7,.05,'#ecd29a',0,.4,0,.03),-.25));for(let i=0;i<25;i++)g.children[0].add(sph(.016,'#a5824a',(i%5-2)*.13,(Math.floor(i/5)-2)*.13,.028));return g}],
  lulav:['לולב ואתרוג',()=>grp(cap(.035,1,'#5aa544',0,.65,0),...[-1,1].flatMap(s=>[rot(cap(.022,.5,'#3f8a3a',s*.09,.45,.02),0,0,-s*.16),sph(.05,'#4fb04a',s*.14,.6,.02),sph(.05,'#4fb04a',s*.11,.45,.03),sph(.05,'#4fb04a',s*.18,.74,.02)]),sph(.13,'#ffe14d',.32,.16,.08,.9,1.15,.9),sph(.025,'#5aa544',.32,.32,.08))],
  megillah:['מגילה',()=>grp(box(.7,.5,.03,'#f6ecd0',0,.36,0,.01),...[-1,1].flatMap(s=>[cyl(.06,.06,.62,WOOD,s*.38,.36,.02),sph(.07,GOLD,s*.38,.7,.02),sph(.07,GOLD,s*.38,.03,.02)]),...[0,1,2,3].map(i=>box(.5,.025,.035,'#6d6a78',0,.5-i*.09,.004,.005)))],
  tefillin:['תפילין',()=>grp(box(.3,.26,.3,'#17181f',0,.22,0,.02),box(.4,.05,.42,'#17181f',0,.08,.02,.02),rot(mesh(new T3.TorusGeometry(.3,.02,8,30),'#17181f',0,.03,-.12),Math.PI/2))],
  aron:['ארון קודש',()=>{const a=grp(box(2,2.7,.5,WOOD,0,1.35,0,.06),box(2.3,.2,.7,'#7d4f25',0,2.75,0,.05),box(1.4,1.85,.1,'#2b3f8a',0,1.25,.25,.03),box(.05,1.85,.12,GOLD,0,1.25,.26,.01),box(1.4,.12,.13,GOLD,0,2.15,.25,.03));for(const s of[-1,1])a.add(cap(.09,2.2,'#c98a4b',s*.87,1.35,.3),sph(.05,GOLD,s*.12,1.25,.34));return a}],
  bimah:['בימה',()=>grp(box(1.5,.18,1.1,'#7d4f25',0,.09,0,.04),box(1.1,.8,.6,WOOD,0,.55,0,.05),rot(box(1.2,.07,.75,'#2b3f8a',0,1.02,.03,.03),.25))],
  shelf:['ארון ספרים',()=>shelf(0,0,1.7,2.3,7,['#7a2f3c','#23408f','#2f6b4f','#5b3620','#e5ae45'])],
  table:['שולחן',()=>tableM(0,0,1.7,'#c98a4b')],
  stable:['שולחן שבת',()=>at(P3.feast(),0,0,0)],
  desk:['שולחן לימוד',()=>grp(tableM(0,0,1.2,WOOD),at(ITEM3.book(),-.2,.92,.05,.2),at(ITEM3.pencil(),.25,.86,.15))],
  board:['לוח כיתה',()=>{const g=grp(box(2.2,1.3,.1,'#c98a4b',0,1.5,0,.04),box(2.05,1.15,.12,'#2f7d5d',0,1.5,0,.02),at(txt('א ב ג',420,220,'#ffffff',120),0,1.5,.07,0,.9));for(const s of[-1,1])g.add(cap(.045,1,'#c98a4b',s*.9,.5,-.02));return g}],
  sukkah:['סוכה',()=>P3.sukkah()],
  tent:['אוהל',()=>{const g=grp(),t=mesh(new T3.ConeGeometry(1.25,1.7,4),'#f2a81d',0,.85,0);t.rotation.y=Math.PI/4;g.add(t,rot(box(.56,1,.06,'#7a3d12',0,.46,.69,.02),-.47));return g}],
  well:['באר',()=>{const g=grp(cyl(.62,.66,.75,'#aab2c6',0,.38,0),cyl(.5,.5,.02,'#2b57b0',0,.765,0));for(let i=0;i<10;i++)g.add(box(.3,.16,.1,i%2?'#c3cad8':'#98a1b6',Math.cos(i*.628)*.62,.3+(i%2)*.24,Math.sin(i*.628)*.62,.04));for(const s of[-1,1])g.add(cap(.05,1.3,WOOD,s*.55,1.15,0));const r=mesh(new T3.ConeGeometry(1,.55,4),'#d8583c',0,2.05,0);r.rotation.y=Math.PI/4;g.add(r,rot(cap(.03,1,WOOD,0,1.55,0),0,0,Math.PI/2),cyl(.01,.01,.5,'#d9b06a',0,1.3,0),at(ITEM3.bucket(),0,1,0));return g}],
  busst:['תחנת אוטובוס',()=>grp(box(2.2,.1,1,'#2f7fe0',0,2.1,0,.04),box(2,1.4,.05,'#cfeaff',0,1.15,-.42,.02),box(1.5,.08,.35,'#d98f45',0,.5,-.2,.03),...[-1,1].map(s=>cap(.045,2,'#6d7690',s*1,1.05,.35)),...[-1,1].map(s=>cap(.045,2,'#6d7690',s*1,1.05,-.42)),cap(.04,2.2,'#6d7690',1.5,1.15,.2),box(.6,.45,.07,'#2b6fc9',1.5,2.2,.2,.05),box(.34,.2,.09,'#ffffff',1.5,2.22,.2,.04))]
};
/* כותרת, שלט ופתק עם טקסט של הילד */
const TX3={title:'כותרת גדולה',sign:'שלט',note:'פתק'};
const linesT=(t,n)=>{const o=[];let c='';for(const w of String(t||'').split(/\s+/)){if(c&&(c+' '+w).length>n){o.push(c);c=w}else c=c?c+' '+w:w}o.push(c||' ');return o.slice(0,5)};
function text3(k,t){const L0=linesT(t||TX3[k],k==='title'?20:14),lh=k==='title'?.5:.3,w=Math.max(...L0.map(x=>x.length))*(k==='title'?.25:.155)+.5,h=L0.length*lh+.24,g=grp(),y=k==='title'?2.4:k==='sign'?1.15:.1;
  if(k==='title')g.add(box(w,h,.12,'#1b2a63',0,y+h/2,0,.12));else if(k==='sign')g.add(cap(.05,1.1,WOOD,0,.6,-.08),box(w,h,.1,'#d98f45',0,y+h/2,0,.06));else g.add(box(w,h,.03,'#fff3a0',0,y+h/2,0,.01));
  L0.forEach((x,i)=>{const m=txt(x,Math.max(200,Math.round(w*200)),Math.round(lh*200),k==='title'?'#ffffff':'#1b2142',Math.round(lh*150));m.position.set(0,y+h-.12-lh*(i+.5),k==='title'?.07:k==='sign'?.056:.03);g.add(m)});return g}
/* רקעים נוספים */
const hillS=(g,L0)=>L0.forEach(([x,z,s,c])=>g.add(sph(1,c,x,-1,z,s*1.3,s*.75,s*.5)));
const cone=(r,h,c,x,y,z,n=7)=>{const m=mesh(new T3.ConeGeometry(r,h,n),M(c,{flatShading:true}),x,y,z);return m};
Object.assign(PLX,{
  hood(g){[['house1',-4.6,0],['apts',-1.6,-1],['house2',1.6,.2],['house1',4.8,0]].forEach(([k,x,z],i)=>g.add(at(BLD[k][1](),x,0,-4.4+z,0,1)));g.add(tree(3.3,-3.4,.7),tree(-3.2,-3.3,.7))},
  shops(g){['groc','bakery','toys','books'].forEach((k,i)=>g.add(at(BLD[k][1](),-4.8+i*3.2,0,-3.9)))},
  city(g){[['tower',-6.4,-6],['apts',-3.6,-5],['mall',.6,-5],['tower',4,-6],['apts',6.6,-5]].forEach(([k,x,z])=>g.add(at(BLD[k][1](),x,0,z)));for(const x of[-2.8,2.8])g.add(cyl(.05,.06,2.2,'#3b4058',x,1.1,-.5),sph(.16,'#ffe9a8',x,2.3,-.5))},
  market(g){[['#e4572e','🍅🥒🍎'],['#2f7fe0','🥖🥨🧀'],['#2fa566','🍉🍇🍌']].forEach(([c,e],i)=>{const s=grp(box(2.2,.8,.8,'#c98a4b',0,.4,0,.05),box(2.3,.08,.95,'#ffffff',0,.83,0,.03));for(let k=0;k<6;k++)s.add(rot(box(.39,.05,1.1,k%2?'#ffffff':c,-.98+k*.39,2.05,.1,.02),.24));for(const a of[-1,1])for(const b of[-1,1])s.add(cap(.035,1.9,'#96602f',a*1.05,1,b*.38));emSplit(e).forEach((q,k)=>s.add(at(emo3(q,.5),-.65+k*.65,.86,.2)));g.add(at(s,-3.7+i*3.7,0,-3))});hillS(g,[[-8,-13,4,'#d9c79a'],[7,-14,5,'#cdb887']]);g.add(at(BLD.house1[1](),-6.8,0,-5.5),at(BLD.apts[1](),1.9,0,-6.4),at(BLD.house2[1](),6.6,0,-5.6))},
  park(g){g.add(tree(-4.2,-3.6,1),tree(4.6,-3.8,1.1),tree(1,-5.4,.9),bench(-1.6,-2.4));const f=grp(cyl(1.1,1.2,.35,'#c3cad8',0,.18,0),cyl(.98,.98,.04,'#4aa8ef',0,.36,0),cyl(.12,.16,.9,'#c3cad8',0,.6,0),cyl(.42,.2,.12,'#c3cad8',0,1.05,0),sph(.16,'#a9dcff',0,1.2,0));g.add(at(f,2.1,0,-2.9));['#ef5da8','#ffd23f','#7b4fd0','#e4572e'].forEach((c,i)=>g.add(flower(-3.4+i*.35,-2.2,c)))},
  farm(g){g.add(at(BLD.barn[1](),-3.8,0,-4.4),at(BLD.mill[1](),4.6,0,-5,0,.9),P3.fence(-3.1));for(let i=0;i<3;i++)g.add(rot(cyl(.42,.42,.6,'#f0c45c',1+i*.75,.42,-3.7),0,0,Math.PI/2))},
  ocean(g){for(let i=0;i<22;i++){const w=rot(sph(1,i%2?'#4db1e6':'#3aa3dc',((i*37)%22-11)*1.1,-.08,-1-((i*13)%9)*1.1,1.6,.13,.35));g.add(w)}g.add(cone(1.5,1.6,'#8fa3b8',-7,.6,-13),cone(2.2,2.4,'#7d93ab',-5,.9,-14))},
  desert(g){hillS(g,[[-8,-12,5,'#e9c07a'],[1,-14,7,'#e2b56c'],[9,-12,5,'#ecc784']]);[[-4.4,-3.4,1.3],[3.9,-4.2,1.6],[5.6,-2.6,1]].forEach(([x,z,s])=>g.add(at(grp(cap(.22,1.1,'#3f9a45',0,.75,0),cap(.12,.4,'#3f9a45',.42,1,0),rot(cap(.11,.24,'#3f9a45',.26,.78,0),0,0,1.57),cap(.12,.3,'#3f9a45',-.42,1.15,0),rot(cap(.11,.24,'#3f9a45',-.26,.98,0),0,0,1.57)),x,0,z,0,s)));g.add(rock(-1.2,-4,1))},
  mount(g){[[-7,-12,4.2,6],[-2.5,-14,5,7.6],[3.4,-13,4.6,6.6],[8,-12,4,5.4]].forEach(([x,z,r,h])=>g.add(cone(r,h,'#8a93a8',x,h/2-.4,z,6),cone(r*.36,h*.36,'#ffffff',x,h*.82-.38,z,6)));[[-5,-4,1.1],[4.8,-4.4,1.2],[6.2,-5,1.4],[-6.4,-5,1.3]].forEach(a=>g.add(fir(...a)));g.add(rock(1.8,-3.6,1))},
  river(g){const m=mesh(new T3.PlaneGeometry(60,2.6),M('#4aa8ef',{roughness:.2}),0,.02,-3.3);m.rotation.x=-Math.PI/2;m.castShadow=false;g.add(m,tree(-4.6,-5.6,1),tree(4.4,-5.8,1.1),rock(-2.4,-2.1,.6),rock(3,-4.6,.8));for(let i=0;i<8;i++)g.add(cap(.03,.6,'#3f8a3a',-1.2+i*.16,.35,-4.8+(i%3)*.12))},
  snow(g){hillS(g,[[-9,-13,5,'#ffffff'],[2,-15,7,'#eaf2fc'],[11,-13,5,'#ffffff']]);[[-5,-4,1.2],[-3.4,-5,1],[4.6,-4.4,1.3],[6.2,-5.2,1.1]].forEach(([x,z,s])=>{const t=fir(x,z,s);[[.5,1.18],[.38,1.72],[.26,2.3]].forEach(([r,y])=>t.add(sph(r,'#ffffff',0,y,0,1.1,.25,1.1)));g.add(t)});g.add(at(BLD.house1[1](),.4,0,-5.4))},
  space(g){for(const[x,z,r]of[[-3.2,-2.4,.8],[2.6,-3.4,1.1],[5,-1.8,.6],[-5.4,-4,1.2]])g.add(rot(mesh(new T3.TorusGeometry(r,r*.18,10,30),'#857da6',x,.02,z),Math.PI/2));g.add(sph(1.5,'#ff9a5c',-5.6,5.4,-14),sph(.9,'#5db7f5',5.4,6.2,-15),rot(mesh(new T3.TorusGeometry(2.2,.12,8,50),'#ffd98a',-5.6,5.4,-14),1.3,.3));const n=new Float32Array(600);for(let i=0;i<200;i++){n[i*3]=Math.sin(i*91.7)*22;n[i*3+1]=.5+Math.abs(Math.sin(i*37.1))*13;n[i*3+2]=-18}const b=new T3.BufferGeometry();b.setAttribute('position',new T3.BufferAttribute(n,3));g.add(new T3.Points(b,new T3.PointsMaterial({color:'#ffffff',size:.12})))},
  plain(){},
  kitchen(g){g.add(box(5.4,.95,.8,'#5b8fd8',-.8,.48,-3,.04),box(5.5,.08,.9,'#ffffff',-.8,.98,-3,.03),box(1.1,2.3,.9,'#f4f7fd',3.1,1.15,-3,.08),box(.05,.5,.06,'#8d97b5',2.72,1.5,-2.52,.02),box(5.4,.8,.45,'#7aa9e6',-.8,2.45,-3.2,.04),box(.9,.9,.1,'#2a2f45',-1.8,.46,-2.6,.03),at(emo3('🍲',.5),-1.8,1.02,-2.8),at(emo3('🥕',.4),.4,1.02,-2.8),at(emo3('🍞',.45),-.4,1.02,-2.8),tableM(.6,-1.4,1.8,'#c98a4b'),at(emo3('🍎',.32),.2,.78,-1.2),at(emo3('🥛',.36),.8,.78,-1.2))},
  bedroom(g){const b=grp(box(1.5,.4,2.2,WOOD,0,.25,0,.05),box(1.42,.24,2.05,'#ffffff',0,.52,0,.08),box(1.5,.2,1.35,'#2f7fe0',0,.6,.38,.08),box(.9,.18,.42,'#ffffff',0,.72,-.7,.08),box(1.5,1.1,.12,WOOD,0,.55,-1.1,.05));g.add(at(b,-2.4,0,-2.1),tableM(-1,-2.8,.7,'#c98a4b'),at(emo3('⏰',.36),-1,.78,-2.6),shelf(3.1,-3.2,1.5,2.1,5,['#e4572e','#ffd23f','#2f7fe0','#2fa566']),win(.8,2,-3.42,'#bfe6ff'),at(emo3('🧸',.6),1.6,0,-2.4))},
  shabbat(g){g.add(at(P3.feast(),0,0,-1.9),win(-3,2.1,-3.42,'#6f74b8'),shelf(3.4,-3.2,1.6,2.3,3,['#7a2f3c','#4a2d1c','#23305e','#2f4f3f']),cyl(.02,.02,1,GOLD,0,3.9,-1.9));for(let i=0;i<5;i++){const a=i*1.257;g.add(sph(.12,'#ffe9a8',Math.cos(a)*.5,3.35,-1.9+Math.sin(a)*.5))}for(const x of[-2.1,2.1])g.add(at(grp(box(.56,.08,.52,'#7a2f3c',0,.46,0,.03),box(.56,.6,.07,'#7a2f3c',0,.85,-.24,.03),...[-1,1].flatMap(a=>[-1,1].map(b=>cyl(.03,.03,.44,WOOD,a*.22,.22,b*.2)))),x,0,-1.9,-Math.sign(x)*1.2))},
  lib(g){const c=['#7a2f3c','#23408f','#2f6b4f','#e5ae45','#7b4fd0','#e4572e'];for(let i=0;i<4;i++)g.add(shelf(-4.2+i*2.2,-3.2,2.05,2.6,5+i*13,c));g.add(tableM(1.8,-1.5,1.8,WOOD),at(ITEM3.book(),1.5,.88,-1.4,.3),at(ITEM3.book(),2.1,.88,-1.5,-.3),win(4.8,2,-3.42,'#bfe6ff'))},
  hospital(g){const b=grp(box(2.2,.16,1.1,'#c3ccda',0,.62,0,.04),box(2.1,.2,1,'#ffffff',0,.8,0,.08),box(1.3,.12,1.04,'#8fd6cf',.38,.92,0,.05),box(.42,.16,.75,'#ffffff',-.78,.96,0,.07));for(const x of[-.95,.95])for(const z of[-.42,.42])b.add(cyl(.03,.03,.6,'#8d97b5',x,.3,z));g.add(at(b,-1.6,0,-2),cyl(.03,.03,2,'#8d97b5',-3.1,1,-2.2),box(.28,.4,.1,'#cfeaff',-3.1,2,-2.1,.05),win(1.2,2.1,-3.42,'#bfe6ff'),box(1,1.5,.5,'#ffffff',3.6,.75,-3,.05),box(.5,.14,.05,'#e8453c',3.6,1,-2.73,.02),box(.14,.5,.05,'#e8453c',3.6,1,-2.73,.02),at(emo3('💊',.4),3.6,1.5,-2.9))}
});
/* הקטלוג כולו */
const CATS=[['ch','דמויות'],['an','בעלי חיים'],['ob','חפצים'],['je','יהדות ובית'],['fd','אוכל'],['bd','מבנים'],['sh','חנויות'],['vh','כלי תחבורה'],['na','טבע ושמיים'],['tx','כותרות ושלטים']];
const CATA={};for(const[k,d]of Object.entries(CHARS))if(k!=='man')CATA['c:'+k]={n:d.n,cat:d.k==='p'?'ch':d.k==='a'?'an':'vh',c:k,big:1};
for(const g of['an','ob','fd','vh','na'])EM[g].forEach(x=>{CATA['e:'+x[0]]={n:x[1],cat:g,e:x[0]}});
for(const k in JEW)CATA['j:'+k]={n:JEW[k][0],cat:'je',f:JEW[k][1]};for(const k in BLD)CATA['b:'+k]={n:BLD[k][0],cat:BLD[k][2]?'sh':'bd',f:BLD[k][1]};for(const k in TX3)CATA['t:'+k]={n:TX3[k],cat:'tx',t:k};
/* נושא -> רקעים ופריטים מתאימים */
const THEMES=[[/חלל|כוכב|חללית|ירח|אסטרונאוט/,'space','c:pilot e:🚀 e:🛸 e:⭐ e:🌙 e:🔭 e:🌟'],[/ים|חוף|דייג|אוני|סיר|צול|גלים|לווייתן|אי בודד/,'ocean sea','c:fisher c:sailor e:⛵ e:🚢 e:🐬 e:🐳 e:🐟 e:🏝️ b:light e:⚓'],[/חווה|שדה|פרה|חקלא|טרקטור|קציר/,'farm field','c:farmer c:shepherd c:cow c:goat c:sheep c:tractor e:🐓 e:🐤 b:barn b:mill e:🌾'],[/יער|מערה|מחנה|קמפינג/,'forest mount','c:yossi c:dani e:🌲 e:🦊 e:🐻 e:🦉 j:tent e:🔥 e:🍄 e:🔦'],[/מדבר|גמל/,'desert','c:shepherd e:🐪 e:🌵 j:tent j:well e:🦎 e:🧭'],[/שלג|חורף|קר/,'snow mount','c:yossi c:dani e:⛄ e:❄️ e:🧣 e:🧤 e:🐧'],[/חנוכ|סביבון|נס פך/,'shabbat home','c:aba c:yossi c:dani j:menorah j:dreidel e:🍩'],[/פורים|משלוח|מגיל/,'home street','c:yossi c:dani c:saba j:megillah e:🎁 e:🧺 e:🍬'],[/סוכות|סוכה|לולב|אתרוג/,'yard','c:aba c:yossi j:sukkah j:lulav e:🍎 e:🔨 e:🪜'],[/פסח|סדר|מצה/,'shabbat','c:aba c:saba c:yossi j:matzah j:cup e:🧹'],[/שבת|קידוש|חלה/,'shabbat home','c:aba c:saba c:yossi j:candles j:challah j:cup j:siddur'],[/ראש השנה|שופר|כיפור/,'shul','c:tokea c:rav j:shofar e:🍎 e:🍯 j:siddur'],[/כבא|שריפה|אש/,'street hood','c:fireman c:fire b:firest e:🔥 e:🧯 e:🪜'],[/שוטר|גנב|משטרה|בלש|תעלומה|סוד/,'city street','c:police c:police_car b:polst e:🔦 e:🗝️ e:💰 e:📜'],[/רופא|חולה|בית חולים|אמבולנס/,'hospital','c:doctor c:medic c:ambulance b:hosp e:🩹 e:🛏️'],[/כית|בית ספר|תלמוד תורה|מבחן|מורה|חבר/,'school schoolst','c:more c:yossi c:dani c:natan j:board j:desk e:🎒 e:📚 e:✏️'],[/בית כנסת|תפיל|תורה|בית מדרש/,'shul beit','c:rav c:chazan c:yossi j:torah j:aron j:bimah j:siddur'],[/חנות|שוק|קניות|מכולת/,'market shops','c:seller c:grocer c:yossi b:groc e:🛒 e:🪙 e:🍅 e:🧺'],[/לאפות|עוגה|בישול|מטבח|מאפייה/,'kitchen shop','c:baker c:cook c:yossi e:🎂 e:🍞 e:🥚 e:🥣'],[/חיות|גן חיות|אריה|פיל|ספארי/,'park forest','c:yossi e:🦁 e:🐘 e:🦒 e:🐒 e:🦓 e:🐊'],[/טיול|נסיעה|רכבת|מטוס|מסע/,'river mount','c:yossi c:dani c:driver c:bus c:train e:🎒 e:🗺️ e:🧭 e:✈️'],[/בנ[הי]|בית חדש|פועל/,'hood','c:builder c:carpenter c:truck e:🔨 e:🪚 e:🧰 e:🪜 b:house1'],[/גינה|פרח|שתיל/,'garden park','c:gardener c:saba e:🌷 e:🌻 e:🪴 e:🐝 e:🦋'],[/משחק|כדור|תחרות|מרוץ/,'play park','c:yossi c:dani c:moshe e:⚽ e:🎈 e:🪁 e:🎖️']];
function suggest(tp){const t=String(tp||''),bg=[],it=[],add=(a,v)=>v.split(' ').forEach(x=>{if(x&&!a.includes(x)&&(a===bg?PLACES[x]:CATA[x]))a.push(x)});for(const[r,b,i]of THEMES)if(new RegExp('(^|[^א-ת])[והבלמכש]{0,2}('+r.source+')').test(t)){add(bg,b);add(it,i)}
  const ws=t.split(/\s+/).map(bareW).filter(w=>w.length>1);for(const w of ws){const P0=preW(w);for(const[k,x]of Object.entries(CATA)){const n=bareW(x.n.split(' ')[0]);if(n.length>1&&(P0.includes(n)||P0.includes(n.replace(/^ה/,''))||P0.some(q=>'ה'+q===n)))add(it,k)}for(const[k,x]of Object.entries(PLACES))if(P0.some(q=>q.length>2&&bareW(x.n).replace(/^ה/,'')===q))add(bg,k)}return{bg:bg.slice(0,8),it:it.slice(0,30)}}
const ACT3=[['stand','עומד'],['sit','יושב'],['wave','מנופף'],['point','מצביע'],['jump','קופץ'],['dance','רוקד'],['clap','מוחא כפיים'],['laugh','צוחק'],['cry','בוכה'],['shiver','רועד'],['think','חושב'],['read','קורא'],['write','כותב'],['pray','מתפלל'],['sing','שר'],['eat','אוכל'],['drink','שותה'],['phone','מדבר בטלפון'],['build','בונה בפטיש'],['sweep','מטאטא'],['water','משקה'],['sow','שותל'],['search','מחפש'],['give','מושיט יד'],['reach','מרים ידיים'],['cover','מתגונן'],['pet','כורע'],['fall','נופל'],['sleep','ישן']];
const ACTA=[['stand','עומד'],['sit','יושב'],['jump','קופץ'],['run','רץ במקום'],['sleep','ישן']],ACTV=[['stand','עומד'],['honk','מנוע פועל']],ACTO=[['still','עומד במקום'],['sway','מתנדנד'],['float','מרחף'],['hop','קופץ'],['spin','מסתובב'],['shake','רועד'],['pulse','גדל וקטן']];
const WX3={clear:'בהיר',clouds:'מעונן',rain:'גשם',storm:'סופת ברקים',snow:'שלג',wind:'רוח',fog:'ערפל',rainbow:'קשת'};

/* הבמאי: מקבל תסריט ומזיז את הצעצועים */
const Dir=(()=>{
let R,scene,cam,sun,hemi,env,set,actors={},items={},gen=null,clock=0,cb={},paused=false,ladder=null,part=null,cast=[];
const foc={x:0,y:1.1,w:8,cx:0,cy:1.1,cw:8},narr={until:0},UP=new T3.Vector3();let speakers=[],voiceEnd=null;
function init(canvas,cbs){cb=cbs;R=new T3.WebGLRenderer({canvas,antialias:true,preserveDrawingBuffer:!!cbs.keep});R.shadowMap.enabled=true;R.shadowMap.type=T3.PCFSoftShadowMap;R.toneMapping=T3.NoToneMapping;
  scene=new T3.Scene();cam=new T3.PerspectiveCamera(30,16/9,.1,80);hemi=new T3.HemisphereLight('#fff','#c9b79a',1.5);sun=new T3.DirectionalLight('#fff',2.6);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-8,right:8,top:7,bottom:-4,near:1,far:26});sun.shadow.bias=-.0006;sun.shadow.normalBias=.025;scene.add(hemi,sun,sun.target);
  const e=new T3.Scene();e.background=new T3.Color('#8b95ab');for(const[x,y,z,w,h]of[[0,6,3,7,3],[-6,3,3,2,5],[6,2,4,2,4]]){const m=new T3.Mesh(new T3.PlaneGeometry(w,h),new T3.MeshBasicMaterial({color:'#fff',side:2}));m.position.set(x,y,z);m.lookAt(0,0,0);e.add(m)}
  const pm=new T3.PMREMGenerator(R);env=pm.fromScene(e,.03).texture;scene.environment=env}
function light(time){const s=SKY[time],n=time==='night';sun.color.set(s[2]);sun.intensity=s[3]*(set.P.out?.86:.7);hemi.intensity=n?.75:(set.P.out?1.15:1.3);sun.position.set(time==='evening'?-7:4.5,time==='evening'?6:9,7);const v=n?.28:.5;scene.traverse(o=>{if(o.material&&o.material.isMeshStandardMaterial)o.material.envMapIntensity=v})}
let fx=[],worn=[];const X={};
function clearAll(){if(fsc){for(const id of Object.keys(actors))dropF(id);fsc=null;scene.fog=null;foc.free=0;ring&&scene.remove(ring)}fx=[];foc.lock=0;worn.forEach(o=>o.parent&&o.parent.remove(o));worn=[];if(set){set.bg&&set.bg.dispose();const keep=new Set(geos.values());set.g.traverse(o=>{if(o.geometry&&!keep.has(o.geometry))o.geometry.dispose()})}for(const k in actors)scene.remove(actors[k].m.root);for(const k in items){items[k].parent&&items[k].parent.remove(items[k])}actors={};items={};if(ladder){scene.remove(ladder);ladder=null}if(set)scene.remove(set.g)}
const build=id=>{const d=CHARS[id];return d.k==='p'?person(d):d.k==='a'?animal(d):vehicle(id,d)};
const pool={};
function add(id,n){const m=pool[id]||(pool[id]=build(id));m.root.visible=true;const a={id,n,m,k:CHARS[id].k,x:0,y:0,z:.5,ry:0,emo:'calm',pose:'stand',sp:0,ph:Math.random()*6,cur:{},talk:0,yaw:0,bl:Math.random()*3,hop:0};scene.add(m.root);actors[id]=a;return a}
const spot=k=>set.P.spots[k];
function where(t,a){if(actors[t]&&t!==a?.id){const o=actors[t];return{x:o.x,z:o.z,y:o.y+o.m.h*.7,o}}const s=spot(t);if(s)return{x:s.x,z:s.z,y:s.c||1,s};if(items[t]){UP.set(0,0,0);items[t].getWorldPosition(UP);return{x:UP.x,z:UP.z,y:UP.y,it:1}}return null}
function floorItem(k,x,y,z){const o=items[k]||(items[k]=ITEM3[k]());o.parent&&o.parent.remove(o);o.position.set(x,y,z);o.rotation.set(0,.4,0);scene.add(o);return o}
function hold(a,k){if(a.hold&&a.hold!==k)drop(a);const o=items[k]||(items[k]=ITEM3[k]());for(const j in actors)if(actors[j].hold===k)actors[j].hold=null;o.parent&&o.parent.remove(o);o.position.set(0,k==='basket'||k==='bucket'?-.18:0,.06);o.rotation.set(k==='umbrella'?1.2:.9,0,0);a.m.J.rh.add(o);a.hold=k}
function drop(a){if(a.hold){floorItem(a.hold,a.x+.45,.16,a.z+.25);a.hold=null}}
function load(pt,cst){clearAll();part=pt;cast=cst;speakers=[];narr.v=null;narr.until=0;makeSet.extra=1;set=makeSet(pt.p,pt.t);makeSet.extra=0;scene.add(set.g);scene.background=set.bg;light(pt.t);
  const ids=[];for(const l of pt.l)if(l.c!=='_n')for(const q of[l.c,l.t])if(CHARS[q]&&!ids.includes(q)&&cst.some(c=>c.id===q))ids.push(q);
  const used=ids.filter(i=>canV(pt.p)||CHARS[i].k!=='v'),walkers=used.filter(i=>CHARS[i].k!=='v'),first={};pt.l.forEach(l=>{if(l.c!=='_n'&&!first[l.c])first[l.c]=l});
  const onIt=walkers.filter(i=>first[i]&&['on','sit'].includes(first[i].a)),slots=walkers.filter(i=>!onIt.includes(i)),n=slots.length,gap=n>3?1.25:1.5;
  let v=0;for(const id of used){const a=add(id,cst.find(c=>c.id===id).n),f=first[id];a.emo=(f&&f.e)||pt.e;
    if(a.k==='v'){a.z=-1.45;a.ry=0;a.slot=-1.3+(v++)*3.4;a.x=a.slot}else{const i=slots.indexOf(id);a.slot=i<0?0:((n-1)/2-i)*gap;a.x=a.slot;a.z=.55+(i%2)*.25}
    if(f&&f.a==='enter')a.x=a.k==='v'?-9:(a.slot>=0?7:-7);
    if(f&&(f.a==='on'||f.a==='sit'))perch(a,f.t)}
  /* חפצים שמישהו עומד להרים מחכים במקום הנכון */
  const vp={};for(const l of pt.l){if(['go','run'].includes(l.a))vp[l.c]=l.t;if(l.a==='pick'&&ITEMS[l.t]&&!items[l.t]&&actors[l.c]){const s=spot(vp[l.c]),a=actors[l.c];if(s){const y=s.s?s.s+.13:({table:.92,counter:1.14,fruit:.95,desk:.9}[vp[l.c]]||.15);floorItem(l.t,s.x+.4,y,y>.2?s.z+(s.s?.05:-.3):s.z+.55)}else floorItem(l.t,a.slot+.7,.15,.9)}}
  for(const k in actors){snap(actors[k])}if(pt.t==='rain'){Object.assign(X,{put:o=>{set.g.add(o);return o},fx:f=>fx.push(f)});rain(X);clouds(X)}foc.x=foc.cx=0;foc.y=foc.cy=1.35;foc.w=foc.cw=8.4;update(.001)}
function perch(a,t){if(t==='floor'||!spot(t)){if(a.k==='p'){a.pose='sit';a.y=-.42*a.m.s}else a.pose='sitA';return}const s=spot(t);a.x=s.x+(s.s&&Object.values(actors).some(o=>o!==a&&o.on===t)?.7:0);a.on=t;a.z=s.z+(s.c?.1:.1);const h=s.s||s.c;if(a.k==='p'){a.y=h-.42*a.m.s;a.pose='sit'}else{a.y=h+.02;a.pose='sitA'}a.ry=0}
const ease=(a,b,r,dt)=>a+(b-a)*(1-Math.exp(-r*dt));
const turn=(a,t)=>{let d=(t-a.ry)%(Math.PI*2);if(d>Math.PI)d-=Math.PI*2;if(d<-Math.PI)d+=Math.PI*2;return a.ry+d};
function snap(a){a.cur={};a.rry=a.ry}
/* ---------- תנוחה בכל רגע ---------- */
function pose(a,dt){
  const J=a.m.J,t=clock+a.ph,s=Math.sin,e=a.emo,r=a.m.root;a.bl-=dt;const blink=a.bl<0?1:0;if(a.bl<-.13)a.bl=1.6+Math.random()*3;
  a.rry=ease(a.rry??a.ry,turn({ry:a.rry??a.ry},a.ry),9,dt);
  let hop=a.hop;r.position.set(a.x,a.y+hop,a.z);r.rotation.y=a.rry;
  if(a.k==='v'){a.m.W.forEach(([g,rad])=>g.rotation.z-=a.sp*(a.dir||1)*dt/rad);a.m.body.position.y=a.sp?Math.abs(s(t*16))*.018:s(t*9)*.004;a.m.body.rotation.z=a.honk?s(clock*40)*.012:0;return}
  const q={lax:0,laz:.1,lay:0,lex:-.15,rax:0,raz:.1,ray:0,rex:-.15,ll:0,rl:0,lk:0,rk:0,tx:0,tz:0,hx:0,hy:0,hz:0,by:s(t*2.1)*.006,bx:0};
  const open=a.talk?(s(clock*17)+s(clock*11.3)>.2?2:s(clock*17)>-.6?1:0):0;
  a.m.face.draw(e,a.pose==='sleep'?1:blink,a.pose==='sleep'?0:open);
  if(a.k==='p'){
    q.hy=s(t*.6)*.12;q.hz=s(t*.45)*.04;
    if(e==='happy'){q.by+=Math.abs(s(t*3))*.02;q.laz=q.raz=.2;q.hz=s(t*2)*.08}
    if(e==='sad'){q.hx=.2;q.tx=.1;q.laz=q.raz=.03;q.hy=s(t*.5)*.08}
    if(e==='angry'){q.laz=q.raz=.62;q.lex=q.rex=-1.55;q.lay=.9;q.ray=-.9;q.tx=.07;q.hx=.08;q.hz=s(t*5)*.03}
    if(e==='scared'){q.lax=q.rax=-1;q.lex=q.rex=-1.9;q.lay=.35;q.ray=-.35;q.tx=-.08;q.tz=s(t*32)*.018}
    if(e==='worried'){q.rax=-.75;q.rex=-2.15;q.ray=-.4;q.lax=-.5;q.lex=-1.3;q.lay=.8;q.hz=.12+s(t)*.05}
    if(e==='surprised'){q.laz=q.raz=.85;q.lex=q.rex=-1.2;q.lax=q.rax=-.4;q.tx=-.08;q.hx=-.1}
    if(e==='shy'){q.hx=.22;q.hy=.32;q.lax=q.rax=-.35;q.lex=q.rex=-.85;q.lay=.7;q.ray=-.7;q.tz=s(t*1.6)*.05}
    if(e==='tired'){q.hx=.25+s(t*.9)*.1;q.tx=.12;q.laz=q.raz=.02}
    if(a.talk){q.rax=-.75+s(t*3.4)*.3;q.rex=-1.15+s(t*4.1)*.35;q.ray=-.2;q.lax=-.35+s(t*2.7+1)*.28;q.lex=-.9+s(t*3.3)*.3;q.hx+=s(t*5)*.06;q.hy=s(t*1.7)*.18}
    if(a.think){q.rax=-.95;q.rex=-2.05;q.ray=-.45;q.hx=-.14;q.hz=.16;q.lax=-.45;q.lex=-1.35;q.lay=.85}
    const w=a.pose;
    if(a.sp){const f=clock*(a.sp>2.6?13:8.4),A=a.sp>2.6?.95:.58,c=s(f);q.ll=c*A;q.rl=-c*A;q.lk=Math.max(0,s(f-1.7))*A*1.3;q.rk=Math.max(0,-s(f-1.7))*A*1.3;q.by=Math.abs(Math.cos(f))*.05;q.lax=-c*A*.9;q.rax=c*A*.9;q.lay=q.ray=0;q.laz=q.raz=.12;q.lex=q.rex=a.sp>2.6?-1.5:-.45;q.tz=c*.05;q.tx=a.sp>2.6?.2:.05;if(e==='sad'||e==='tired')q.hx=.3}
    if(w==='sit'){const fl=a.y<-.1;q.ll=q.rl=-1.5;q.lk=q.rk=fl?.06:1.45+s(t*2)*.07;if(!a.talk&&!a.think&&(e==='calm'||e==='sad'||e==='tired')){q.lax=q.rax=-.55;q.lex=q.rex=-.7}}
    if(w==='point'){const k=a.side<0?'r':'l';/* יד ימין של הדמות היא בצד החיובי */q[k+'ax']=-1.5+s(t*5)*.05;q[k+'ay']=a.yaw;q[k+'ex']=-.03;q[k+'az']=0}
    if(w==='wave'){q.rax=-.2;q.raz=2.45+s(t*9)*.28;q.rex=-.25;q.ray=0;q.hz=.12}
    if(w==='clap'){const c=Math.abs(s(t*7.5));q.lax=q.rax=-1.15;q.lex=q.rex=-.75;q.lay=.12+(1-c)*.55;q.ray=-q.lay;q.lay=-q.ray-0;q.lay=.62-c*.55+.05;q.ray=-q.lay;q.by+=c*.03}
    if(w==='dance'){const c=s(t*6);q.laz=1.5+c*.7;q.raz=1.5-c*.7;q.ll=c*.5;q.rl=-c*.5;q.lk=Math.max(0,c)*.8;q.rk=Math.max(0,-c)*.8;q.by=Math.abs(c)*.12;q.tz=c*.13;q.lex=q.rex=-.6;q.lay=q.ray=0}
    if(w==='jump'){q.laz=q.raz=hop>.05?2.3:.5;q.ll=q.rl=hop>.05?-.25:-.55;q.lk=q.rk=hop>.05?.5:1.1;q.by=hop>.02?0:-.1;q.lex=q.rex=-.2;q.lax=q.rax=0;q.lay=q.ray=0}
    if(w==='search'){q.tx=.42;q.hy=s(t*1.9)*.75;q.hx=.12;q.rax=-.7;q.rex=-1.55;q.ray=-.2;q.lax=-.5+s(t*3)*.3;q.lex=-.6}
    if(w==='crouch'){q.ll=q.rl=-1.15;q.lk=q.rk=1.95;q.by=-.24;q.tx=.55;q.rax=-1.1;q.rex=-.1;q.lax=-.3;q.hx=.1}
    if(w==='give'){q.rax=-1.42;q.rex=-.12;q.ray=-.1;q.tx=.1}
    if(w==='take'){q.rax=-1.25;q.lax=-1.25;q.rex=q.lex=-.35;q.tx=.05}
    if(w==='hug'){q.lax=q.rax=-1.35;q.lay=.3;q.ray=-.3;q.lex=q.rex=-.95;q.tx=.14;q.hz=.18}
    if(w==='read'){q.lax=q.rax=-.85;q.lay=.42;q.ray=-.42;q.lex=q.rex=-1.05;q.hx=.4;q.tx=.05;q.tz=s(t*1.8)*.05;q.hy=s(t*1.1)*.12}
    if(w==='climb'){const c=s(a.y*9);q.lax=-2.2+c*.5;q.rax=-2.2-c*.5;q.lex=q.rex=-.5;q.ll=-.65+c*.45;q.rl=-.65-c*.45;q.lk=q.rk=.9;q.hx=-.2;q.lay=q.ray=0}
    if(w==='top'){q.lax=-1.6;q.lex=-.5}
    if(w==='fall'){q.bx=-1.45;q.laz=q.raz=1.25;q.ll=-.35;q.rl=-.1;q.by=.14;q.lay=q.ray=0;q.lax=q.rax=0}
    if(w==='sleep'){q.bx=-1.5;q.by=.16+s(t*1.6)*.015;q.lax=q.rax=-.5;q.lex=q.rex=-1.3;q.lay=.6;q.ray=-.6;q.hx=0;q.hy=0;q.hz=.1}
    if(w==='hammer'){const c=Math.pow(Math.abs(s(clock*5.5)),.6);q.rax=-2.1+c*1.1;q.rex=-.9+c*.5;q.ray=0;q.lax=-1.05;q.lex=-.35;q.tx=.1+c*.06;q.hx=.1}
    if(w==='pet'){q.ll=q.rl=-1.15;q.lk=q.rk=1.95;q.by=-.24;q.tx=.4;q.rax=-1.0+s(t*4)*.16;q.rex=-.2;q.ray=s(t*4)*.18;q.lax=-.4;q.lex=-.5;q.hx=.08}
    if(w==='sow'){q.tx=.34;q.rax=-.95+s(t*5)*.2;q.rex=-.25;q.ray=s(t*2.5)*.3;q.hx=.2}
    if(w==='water'){q.tx=.18;q.rax=-1.1+s(t*2)*.06;q.rex=-.2;q.hx=.2}
    if(w==='reach'){q.lax=-2.55+s(t*4)*.12;q.rax=-2.7-s(t*4)*.12;q.lex=q.rex=-.2;q.lay=q.ray=0;q.laz=q.raz=.02;q.hx=-.25;q.by=Math.abs(s(t*2))*.03}
    if(w==='cover'){q.lax=q.rax=-2.35;q.laz=q.raz=.25;q.lex=q.rex=-1.25;q.lay=.3;q.ray=-.3;q.hx=.12;q.tz=s(t*20)*.012}
    if(w==='sing'){q.ll=q.rl=-1.5;q.lk=q.rk=1.4;q.tz=s(clock*2.6)*.1;q.hz=s(clock*2.6)*.12;q.lax=q.rax=-.95;q.lex=q.rex=-.6;q.lay=.35-Math.abs(s(clock*5.2))*.3;q.ray=-q.lay}
    if(w==='cry'){q.hx=.42;q.tx=.14;q.lax=q.rax=-1.25;q.lex=q.rex=-1.75;q.lay=.42;q.ray=-.42;q.by=Math.abs(s(t*9))*.018;q.hy=0}
    if(w==='laugh'){q.hx=-.18+s(t*11)*.05;q.by=Math.abs(s(t*11))*.035;q.lax=q.rax=-.6;q.lex=q.rex=-1.7;q.lay=.6;q.ray=-.6;q.tx=s(t*11)*.04}
    if(w==='eat'||w==='drink'){const c=Math.max(0,s(t*2.6));q.rax=-.75-c*.45;q.rex=-1.35-c*.75;q.ray=-.35;q.hx=w==='drink'?-.18*c:.08*c}
    if(w==='pray'){q.tx=.1+s(t*3)*.13;q.lax=q.rax=-.85;q.lay=.42;q.ray=-.42;q.lex=q.rex=-1.1;q.hx=.3}
    if(w==='write'){q.rax=-.95;q.rex=-.8+s(t*8)*.06;q.ray=-.25+s(t*5)*.16;q.lax=-.8;q.lex=-1.1;q.lay=.5;q.hx=.38;q.tx=.12}
    if(w==='sweep'){q.lax=-.95+s(t*3.4)*.2;q.rax=-.75+s(t*3.4)*.2;q.lay=.5;q.ray=-.35+s(t*3.4)*.35;q.lex=q.rex=-.6;q.tx=.16;q.tz=s(t*3.4)*.08}
    if(w==='shake'){q.rax=-1.3+s(t*9)*.1;q.rex=-.25;q.ray=-.1}
    if(w==='throw'){q.rax=-2.6;q.rex=-.7;q.tx=-.12}
    if(w==='shiver'){q.lax=q.rax=-1;q.lex=q.rex=-1.9;q.lay=.6;q.ray=-.6;q.tz=s(t*38)*.025;q.hx=.15}
    if(w==='standsing'){q.lax=-.7+s(t*2.5)*.3;q.rax=-.7-s(t*2.5)*.3;q.lex=q.rex=-.6;q.laz=q.raz=.5;q.hx=-.12;q.tz=s(t*2.5)*.07}
    if(a.phone){q.rax=-1.0;q.rex=-2.3;q.ray=-.12;q.raz=.35;q.hz=-.1}
    if(a.carry){q.lax=q.rax=-.95;q.lay=.25;q.ray=-.25;q.lex=q.rex=-.95}
    else if(a.hold&&!['point','give','wave','climb','jump','clap','dance','sleep','fall','read','crouch','hug','hammer','sow','water','reach','pet','eat','drink','pray','write','sweep','shake','throw','cry'].includes(w)&&!a.phone&&!a.talk){q.rax=Math.min(q.rax,-.62);q.rex=-.95;q.ray=0;if(a.hold==='umbrella'){q.rax=-.9;q.rex=-1.5}}
    if(a.look!=null&&!a.sp&&w!=='search')q.hy=Math.max(-.95,Math.min(.95,a.look));
    const c=a.cur,rate=a.sp?16:9;for(const k in q)c[k]=c[k]==null?q[k]:ease(c[k],q[k],rate,dt);
    if(a.hold&&items[a.hold])items[a.hold].rotation.x=-(c.rax+c.rex+c.tx);J.la.rotation.set(c.lax,-(-c.lay),-c.laz);J.ra.rotation.set(c.rax,c.ray,c.raz);J.le.rotation.x=c.lex;J.re.rotation.x=c.rex;J.ll.rotation.x=c.ll;J.rl.rotation.x=c.rl;J.lk.rotation.x=c.lk;J.rk.rotation.x=c.rk;
    a.m.tor.rotation.set(c.tx,0,c.tz);a.m.head.rotation.set(c.hx,c.hy,c.hz);a.m.body.position.y=c.by;a.m.body.rotation.x=c.bx;
  }else{
    const g={lf:0,rf:0,lb:0,rb:0,tx:0,hx:0,hy:s(t*.7)*.2,hz:s(t*.5)*.08,by:0,tail:s(t*(e==='happy'?13:3))*(e==='happy'?.6:.22),tl:0,bx:0};
    if(e==='sad'||e==='tired'){g.hx=.4;g.tl=-1}if(e==='scared'){g.hz=s(t*34)*.03;g.tl=-1.1;g.hx=.12}if(a.talk)g.hx=-.18+s(t*9)*.08;
    if(a.sp){const f=clock*(a.sp>2.6?17:11),c=s(f)*(a.sp>2.6?.85:.55);g.lf=g.rb=c;g.rf=g.lb=-c;g.by=Math.abs(Math.cos(f))*.05}
    if(a.pose==='sitA'){g.tx=-.5;g.lb=g.rb=-1.2;g.lf=g.rf=.1;g.by=-.04;g.hx+=.42}if(a.pose==='jump'){g.lf=g.rf=hop>.05?-.7:0;g.lb=g.rb=hop>.05?.6:0}
    if(a.pose==='sleep'){g.by=-.2;g.lf=g.rf=-1.35;g.lb=g.rb=1.35;g.hx=.35;g.hz=.2}if(a.by){g.lf=g.rf=.5;g.lb=g.rb=-.4}
    if(a.look!=null&&!a.sp)g.hy=Math.max(-.9,Math.min(.9,a.look));
    const c=a.cur;for(const k in g)c[k]=c[k]==null?g[k]:ease(c[k],g[k],k==='tail'?30:12,dt);for(const k of['lf','rf','lb','rb'])J[k].rotation.x=c[k];a.m.tor.rotation.x=c.tx;J.tail.rotation.set(c.tl,0,c.tail);a.m.head.rotation.set(c.hx,c.hy,c.hz);a.m.body.position.y=c.by;
    if(a.by){const b=a.by;a.x=b.x+Math.sin(b.rry)*.36*b.m.s;a.z=b.z+Math.cos(b.rry)*.36*b.m.s+.03;a.y=b.y+.6*b.m.s;a.ry=b.rry+1.25;r.position.set(a.x,a.y,a.z)}
  }}
/* ---------- פעולות ---------- */
function*wait(s){let t=0;while(t<s)t+=yield}
const focus=(l,w)=>{if(foc.lock)return;if(foc.free){const a=l[0];foc.x=a.x*.45;foc.w=6.6;foc.y=Math.max(1.45,a.y+a.m.h*.62);return}const xs=l.filter(Boolean).map(o=>o.x),ys=l.filter(Boolean).map(o=>o.y||0);if(!xs.length)return;foc.x=(Math.min(...xs)+Math.max(...xs))/2;foc.w=Math.max(w,Math.max(...xs)-Math.min(...xs)+2.4);foc.y=Math.max(...ys)*.8+(foc.w<5?1.3:1.4)};
function*move(a,x,z,sp){getUp(a);a.look=null;const v=a.k==='v';a.sp=sp;let g=0;while(g++<2000){const dt=yield,dx=x-a.x,dz=z-a.z,d=Math.hypot(dx,dz),st=sp*dt;if(d<=st+.01){a.x=x;a.z=z;break}a.x+=dx/d*st;a.z+=dz/d*st;if(v){a.dir=Math.sign(dx)||1;a.ry=a.dir>0?0:Math.PI;}else a.ry=Math.atan2(dx,dz);foc.x=a.x*.85;foc.w=v?8:6;foc.y=1.4}a.sp=0;if(!v)a.ry=0}
function getUp(a){if(a.on||a.pose==='sit'||a.pose==='sitA'||a.pose==='sleep'||a.pose==='fall'){const up=a.y>.02;if(a.on||up)a.z=Math.max(a.z,(a.z||0)+.55);a.y=0;a.on=null}a.pose='stand';a.hop=0}
const free=(a,x,z)=>{for(let i=0;i<5;i++){if(!Object.values(actors).some(o=>o!==a&&o.k!=='v'&&!o.by&&Math.hypot(o.x-x,o.z-z)<.75&&o.y<.4))break;x+=(x>0?-1:1)*.85}return x};
function*goTo(a,t,sp){const w=where(t,a);if(!w)return;if(a.k==='v'){const side=w.x>0?-1:1;let x=w.x+side*(a.m.len+.85);for(const o of Object.values(actors))if(o!==a&&o.k==='v'&&Math.abs(o.x-x)<o.m.len+a.m.len)x=o.x+side*(o.m.len+a.m.len+.3);yield*move(a,x,-1.45,3.4);return}
  if(w.o){const big=w.o.k==='v'?w.o.m.len+.3:.98,s=a.x>=w.o.x?1:-1;yield*move(a,w.o.x+s*big,w.o.k==='v'?-.3:w.o.y>.4?w.o.z+1.2:w.o.z+.02,sp);a.ry=-s*.85;if(w.o.k!=='v'&&!w.o.by&&w.o.y<.4&&w.o.pose==='stand')w.o.ry=s*.6}
  else if(w.it)yield*move(a,w.x-.42,w.z+(w.y>.3?.75:-.05),sp);
  else{const z=w.s.s?w.z+.95:Math.max(w.z+.85,Object.values(actors).some(q=>q.k==='v')&&!w.s.c?-.2:-2.05),x=free(a,w.x-(w.s.c?.75:0),z);yield*move(a,x,z,sp);a.ry=.5*Math.sign(w.x-x)||0}}
function aim(a,t){const w=where(t,a);if(!w)return null;const g=Math.atan2(w.x-a.x,w.z-a.z);let f=Math.max(-.8,Math.min(.8,g));if(a.y<.3||a.pose==='stand')a.ry=f;let d=g-a.ry;d=Math.atan2(Math.sin(d),Math.cos(d));a.look=Math.max(-.9,Math.min(.9,d));return{w,d}}
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
function*act(l,a){
  const t=l.t,o=actors[t],T=a.k==='v'?3.4:1.9;
  if(!['look','point','stand'].includes(l.a))a.look=null;if(a.phone&&l.a!=='phone'){a.phone=0}
  switch(l.a){
  case'go':yield*goTo(a,t,T);break;
  case'run':yield*goTo(a,t,3.6);break;
  case'enter':if(Math.abs(a.x)<6)a.x=a.k==='v'?-9:(a.slot>=0?7:-7);foc.x=a.slot*.6;yield*move(a,a.slot,a.k==='v'?-1.45:.6,a.k==='v'?4.2:2.3);break;
  case'exit':{const h=a.hold;yield*move(a,a.k==='v'?10:(a.x>1?7.5:-7.5),a.k==='v'?-1.45:Math.max(a.z,.4),a.k==='v'?4.2:2.4);break}
  case'sit':{if(a.on===t&&t){focus([a],5);yield*wait(.9);break}const s=spot(t);if(s){yield*goTo(a,t,T);a.ry=0;yield*wait(.25)}perch(a,t);focus([a],4.6);yield*wait(1);break}
  case'on':if(a.on!==t)perch(a,t);focus([a],5.2);yield*wait(1.3);break;
  case'point':case'look':{const r=aim(a,t);if(r){focus([a,r.w.y>1.5?{x:r.w.x,y:.45}:r.w],5);if(l.a==='point'){a.side=r.d>0?-1:1;a.yaw=r.d;a.pose='point'}}yield*wait(1.5);break}
  case'wave':case'dance':case'clap':getUp(a);a.pose=l.a;focus([a],4.8);yield*wait(l.a==='dance'?2.6:1.7);if(!l.x)a.pose='stand';break;
  case'jump':getUp(a);focus([a],5);a.pose='jump';for(let i=0;i<3;i++){let q=0;while(q<.5){q+=yield;const u=Math.min(1,q/.5);a.hop=u>.2?Math.sin((u-.2)/.8*Math.PI)*.5*a.m.s:0}}a.hop=0;a.pose='stand';break;
  case'search':getUp(a);focus([a],4.4);a.pose='search';yield*wait(2.4);if(!l.x)a.pose='stand';break;
  case'pick':if(o&&o.k==='a'){if(dist(a,o)>1.6&&a.y<.3)yield*goTo(a,t,T);focus([a],4.2);if(a.y<.3){a.pose='crouch';yield*wait(.6)}else yield*wait(.4);o.by=a;o.on=null;o.pose='stand';a.carry=o;a.pose=a.y>.3?'top':'stand';o.emo=l.e||o.emo;yield*wait(.6)}
    else{if(!items[t])floorItem(t,a.x+.6,.15,a.z+.2);yield*goTo(a,t,T);focus([a],4.2);const hi=items[t].position.y>.3;a.ry=hi?2.6:.7;a.pose=hi?'give':'crouch';yield*wait(.65);hold(a,t);yield*wait(.2);a.pose='stand';a.ry=0;yield*wait(.7)}break;
  case'put':if(a.carry){const c=a.carry;a.pose='crouch';yield*wait(.6);c.by=null;a.carry=null;c.y=0;c.x=a.x+.8;c.z=a.z+.2;c.ry=0;yield*wait(.3)}else{if(!a.hold)hold(a,ITEMS[t]?t:'ball');focus([a],4.2);a.pose='crouch';yield*wait(.6);drop(a);yield*wait(.3)}a.pose='stand';break;
  case'give':if(!o)break;hold(a,l.i||'ball');yield*wait(.5);yield*goTo(a,t,T);{const s=Math.sign(o.x-a.x)||1;a.ry=s*1.15;focus([a,o],3.9);a.pose='give';if(o.pose==='stand'&&o.k==='p'){o.ry=-s*1.15;o.pose='take'}yield*wait(.85);const it=l.i||'ball';if(o.k==='p')hold(o,it);else floorItem(it,o.x,.15,o.z+.5);a.hold=null;yield*wait(.7);a.pose='stand';if(o.pose==='take')o.pose='stand';a.ry=s*.6;o.ry=o.pose==='stand'?-s*.6:o.ry}break;
  case'hug':if(!o)break;yield*goTo(a,t,T);{const s=Math.sign(o.x-a.x)||1;yield*move(a,o.x-s*(o.k==='p'?.52*Math.max(a.m.s,o.m.s):.6),o.z+.02,1);a.ry=s*1.45;a.pose='hug';if(o.k==='p'&&o.pose==='stand'){o.ry=-s*1.45;o.pose='hug'}focus([a,o],3.7);yield*wait(2);a.pose='stand';if(o.pose==='hug')o.pose='stand';a.x-=s*.4;a.ry=s*.6;if(o.pose==='stand')o.ry=-s*.6}break;
  case'read':if(a.pose!=='sit')getUp(a);{const sat=a.pose==='sit';hold(a,'book');focus([a],4.2);if(!sat)a.pose='read';yield*wait(2.6);if(!l.x&&!sat)a.pose='stand'}break;
  case'climb':{const s=spot(t);if(!s||!s.c)break;const x=s.x-.68,z=s.z+.62,H=s.c-1.02*(a.m.s/1.27)+.05;yield*move(a,x,z+.25,T);if(!ladder){ladder=grp();for(const q of[-.24,.24])ladder.add(cap(.035,2.5,'#e9edf5',q,1.25,0));for(let i=0;i<8;i++)ladder.add(rot(cap(.026,.42,'#e9edf5',0,.2+i*.31,0),0,0,Math.PI/2));ladder.position.set(x,0,z-.12);ladder.rotation.x=-.13;scene.add(ladder)}yield*wait(.5);a.ry=Math.PI;a.pose='climb';while(a.y<H){a.y+=.85*(yield);a.z=z-a.y*.13;foc.x=a.x*.9;foc.w=5;foc.y=1.4+a.y*.8}a.pose='top';a.ry=1.15;yield*wait(.6);break}
  case'down':if(a.y>.3&&a.k==='p'&&ladder){a.ry=Math.PI*.8;if(!a.carry)a.pose='climb';while(a.y>0){a.y=Math.max(0,a.y-.95*(yield));foc.y=1.4+a.y*.8;foc.x=a.x*.9;foc.w=5}a.pose='stand';scene.remove(ladder);ladder=null;yield*move(a,a.x-.4,.2,1.9)}else{getUp(a);a.z=Math.max(a.z,.4);focus([a],5);yield*wait(1)}break;
  case'fall':getUp(a);focus([a],4.8);a.pose='fall';yield*wait(2);if(!l.x){a.pose='stand';yield*wait(.5)}break;
  case'sleep':focus([a],4.8);a.y=a.on?a.y+.42*a.m.s*(a.k==='p'?1:0):0;a.pose='sleep';yield*wait(2.6);break;
  case'cry':case'laugh':case'shiver':{const st=a.pose==='sit';if(!st)getUp(a);if(l.a==='cry')a.emo='sad';if(l.a==='laugh')a.emo='happy';if(l.a==='shiver'&&!l.e)a.emo='scared';focus([a],4.2);if(!st)a.pose=l.a;yield*wait(2.3);if(!l.x&&!st)a.pose='stand';break}
  case'sing':{const st=a.pose==='sit';if(!st)getUp(a);focus([a],4.6);a.pose=st?'sing':'standsing';a.talk=1;yield*wait(2.8);a.talk=0;a.pose=st?'sit':'stand';break}
  case'eat':case'drink':case'write':case'pray':case'sweep':case'build':case'water':case'sow':{const st=a.pose==='sit',P0=l.a==='build'?'hammer':l.a,it={eat:['apple','cake','bread'].includes(a.hold)?a.hold:'apple',drink:'cup',write:'pencil',pray:'book',sweep:'broom',build:'hammer',water:'can',sow:'basket'}[l.a];if(!st)getUp(a);const bd=(l.a==='water'||l.a==='sow')&&(spot('bed')?'bed':spot('flowers')?'flowers':'');if(bd)yield*goTo(a,bd,T);hold(a,it);focus([a],4.3);if(bd)a.ry=2.4;if(!st||l.a==='eat'||l.a==='drink')a.pose=P0;yield*wait(2.7);if(st)a.pose='sit';else if(!l.x)a.pose='stand';if(bd)a.ry=0;break}
  case'phone':hold(a,'phone');a.phone=1;focus([a],4);yield*wait(1.2);break;
  case'pet':if(!o)break;yield*goTo(a,t,T);{const s=Math.sign(o.x-a.x)||1;a.ry=s*1.1;if(o.k==='a'&&o.m.s<1.25&&o.y<.3)a.pose='pet';else a.pose='shake';if(o.k==='a')o.emo='happy';focus([a,o],3.9);yield*wait(2.3);a.pose='stand';a.ry=s*.6}break;
  case'shake':if(!o)break;yield*goTo(a,t,T);{const s=Math.sign(o.x-a.x)||1;yield*move(a,o.x-s*.86,o.z+.02,1);a.ry=s*1.3;a.pose='shake';if(o.k==='p'&&o.pose==='stand'){o.ry=-s*1.3;o.pose='shake'}focus([a,o],3.8);yield*wait(1.8);a.pose='stand';if(o.pose==='shake')o.pose='stand';a.ry=s*.6;if(o.pose==='stand')o.ry=-s*.6}break;
  case'throw':if(!o)break;{const it=l.i||'ball';hold(a,it);const s=Math.sign(o.x-a.x)||1;a.ry=s*1.1;focus([a,o],5);if(Math.abs(o.x-a.x)<1.6)yield*move(a,o.x-s*2.1,a.z,T);a.ry=s*1.1;a.pose='throw';yield*wait(.7);a.hold=null;const q=items[it];q.parent&&q.parent.remove(q);scene.add(q);a.pose='give';if(o.k==='p'&&o.pose==='stand'){o.ry=-s*1.1;o.pose='take'}const y1=o.k==='p'?.75*o.m.s:.3;let u=0;while(u<1){u=Math.min(1,u+(yield)/.75);q.position.set(a.x+(o.x-a.x)*u,.95*a.m.s*(1-u)+y1*u+Math.sin(u*Math.PI)*.75,a.z+(o.z+.25-a.z)*u);q.rotation.x=u*7}if(o.k==='p')hold(o,it);else floorItem(it,o.x+s*.3,.15,o.z+.4);yield*wait(.5);a.pose='stand';if(o.pose==='take')o.pose='stand'}break;
  case'hide':{const w=where(t,a);if(w){yield*move(a,w.x+(w.o?0:.1),w.z-(w.o?.55:.75),T);a.ry=0;focus([a],4.8);if(a.k==='p')a.pose='crouch';yield*wait(1.8);a.pose='stand'}break}
  case'honk':a.honk=1;focus([a],7);cb.honk&&cb.honk();yield*wait(1);a.honk=0;break;
  case'stop':focus([a],8);yield*wait(.9);break;
  default:if(a.pose!=='stand'&&!a.carry)getUp(a);focus([a],4.8);yield*wait(l.x?.3:1.5)}}
const words=x=>x.trim().split(/\s+/).length;
function*narrDone(){while(clock<narr.until&&!(narr.v&&narr.v.done))yield;if(narr.v&&narr.v.done)yield*wait(.35)}
function*say(l,a){yield*narrDone();cb.caption(cb.cc&&cb.cc()?a.n+': '+l.x.trim():'');const x=l.x.trim(),th=l.m==='think';
  if(a.k!=='v'){const near=Object.values(actors).filter(o=>o!==a&&o.k!=='v'&&!o.by&&Math.abs(o.x)<5&&dist(a,o)<4).sort((p,q)=>dist(a,p)-dist(a,q))[0];if(a.pose==='stand'&&near&&!th&&a.y<.3)a.ry=Math.sign(near.x-a.x)*.5;if(near&&!near.sp&&!th)for(const o of Object.values(actors))if(o!==a&&o.k!=='v'&&!o.by&&o.pose!=='sleep'){const g=Math.atan2(a.x-o.x,a.z-o.z)-o.ry;o.look=Math.max(-.8,Math.min(.8,Math.atan2(Math.sin(g),Math.cos(g))))}focus(near&&dist(a,near)<2.4&&!th?[a,near]:[a],3.7);if(a.y>.6)foc.y=a.y+1.2}
  yield*wait(.35);a[th?'think':'talk']=1;const n=words(x),v=cb.voice&&cb.voice(x,a,l),len=n*.4+1.5;let t=0;const b={a,x,th,n:0};speakers=[b];
  while(t<(v?len*2.6:len)){t+=yield;b.n=Math.ceil(t/.3);if(v&&v.done&&t>1)break;if(!v&&t>n*.36+.3)a.talk=0}
  a.talk=a.think=0;yield*wait(.35);speakers=[];cb.caption('');if(!foc.free&&!['sit','sitA','top','sleep'].includes(a.pose))a.pose='stand'}
function*runPart(pt,cst){load(pt,cst);yield*wait(.7);const ls=pt.l;
  for(let i=0;i<ls.length;i++){const l=ls[i];cb.line&&cb.line(i);
    if(l.c==='_n'){if(!l.x.trim())continue;yield*narrDone();cb.caption(l.x);narr.v=cb.voice&&cb.voice(l.x,null,l);narr.until=clock+(words(l.x)*.42+1)*(narr.v?2.2:1);const nx=ls[i+1];if(!nx||nx.c==='_n')yield*narrDone();else yield*wait(Math.min(1.4,words(l.x)*.2));continue}
    const a=actors[l.c];if(!a)continue;a.emo=l.e||pt.e;yield*act(l,a);if(l.x&&l.x.trim())yield*say(l,a);else yield*wait(.25)}
  yield*narrDone();cb.caption('');foc.x=0;foc.w=8;foc.y=1.4;yield*wait(1.1);cb.line&&cb.line(-1)}
function*film(f,only){const ps=only==null?f.parts.map((p,i)=>i):[only];if(only==null){load(f.parts[0],f.cast);cb.part(-1);cb.card('title');yield*wait(2.6);cb.card('')}
  for(const i of ps){cb.part(i);cb.fade(1);yield*wait(.35);const g=runPart(f.parts[i],f.cast);g.next();cb.fade(0);let r;while(!(r=g.next(yield)).done);}
  cb.part(-1);cb.card(only==null?'end':'done')}
/* ---------- סצנה של סרט: הגדרה, תפאורה נוספת ומהלך ---------- */
function*all(...gs){let live=gs.filter(g=>!g.next().done);while(live.length){const dt=yield;live=live.filter(g=>!g.next(dt).done)}}
function*Do(c,a,t,o){o=o||{};const l={c,a,t:t||'',e:o.e||'',x:o.x||'',m:o.m||'say',i:o.i||''},A=actors[c];if(l.e)A.emo=l.e;yield*act(l,A);if(l.x)yield*say(l,A)}
function scn(sc){clearAll();speakers=[];ladder=null;clock=0;set=makeSet(sc.p,sc.t);scene.add(set.g);scene.background=set.bg;
  Object.assign(X,{A:actors,I:items,g:set.g,foc,focus,wait,move,all,do:Do,say:(c,x,m)=>say({x,m:m||'say'},actors[c]),hold:(c,k)=>hold(actors[c],k),drop:c=>drop(actors[c]),item:floorItem,goTo:(c,t,s)=>goTo(actors[c],t,s||1.9),go:(c,x,z,s)=>move(actors[c],x,z,s||2),fx:f=>fx.push(f),clock:()=>clock,
    wear:(c,o,k)=>{(k?actors[c].m[k]:actors[c].m.tor).add(o);worn.push(o);return o},put:o=>{set.g.add(o);return o}});
  for(const id in sc.who){const[x,z,emo,o]=sc.who[id],a=add(id,CHARS[id].n);Object.assign(a,{x,z,emo:emo||'calm',slot:x,look:null},o||{});if(o&&o.on)perch(a,o.on)}
  if(sc.set)sc.set(X);for(const k in actors)snap(actors[k]);for(const k in actors)if(actors[k].carry)actors[k].carry.by=actors[k];
  light(sc.t==='cloudy'?'cloudy':sc.t);const f=sc.cam||[0,1.4,8.2];foc.x=foc.cx=f[0];foc.y=foc.cy=f[1];foc.w=foc.cw=f[2];update(.001)}
function*runScn(sc){yield*wait(.3);yield*sc.go(X);yield*wait(.5)}
/* ---------- "היוצר הצעיר": סצנה חופשית שהילד בונה מכל הקטלוג ---------- */
let fsc=null,ring=null,fEdit=false,fmodel={};
const rayc=new T3.Raycaster(),ndc=new T3.Vector2(),plG=new T3.Plane(),pv=new T3.Vector3();
const isSky=it=>it.k==='t:title'||(it.k[0]==='e'&&/[fs]/.test(EMI[it.k.slice(2)]?.f||''));
function objF(k,txt){const r=grp();if(k[0]==='e')r.add(emo3(k.slice(2)));else if(k[0]==='t')r.add(text3(k.slice(2),txt));else r.add(CATA[k].f());const b=new T3.Box3().setFromObject(r);return{root:r,h:Math.max(.3,b.max.y),s:1}}
function takeM(it){const ch=it.k[0]==='c'?it.k.slice(2):'',key=ch||it.k+'|'+(it.txt||''),q=fmodel[key]||(fmodel[key]=[]);const m=q.pop()||(ch?build(ch):objF(it.k,it.txt));m.key=key;m.bs=m.root.scale.x;return m}
function giveM(m){m.root.scale.setScalar(m.bs);m.root.rotation.set(0,0,0);scene.remove(m.root);(fmodel[m.key]||(fmodel[m.key]=[])).push(m)}
const HOLDA={read:'book',write:'pencil',pray:'book',eat:'apple',drink:'cup',phone:'phone',build:'hammer',sweep:'broom',water:'can',sow:'basket'};
function holdF(a,k){const key='h:'+a.id;if(items[key]){if(items[key].hk===k){a.hold=key;return}items[key].parent&&items[key].parent.remove(items[key]);delete items[key]}a.hold=null;if(!k||a.k!=='p')return;let o;if(ITEM3[k]){o=ITEM3[k]();o.position.set(0,k==='basket'||k==='bucket'?-.18:0,.06)}else if(EMI[k]){const e=emo3(k,.42);e.position.y=-.2;o=grp(e);o.position.set(0,0,.1)}else return;o.hk=k;a.m.J.rh.add(o);items[key]=o;a.hold=key}
/* הפעולה הקבועה של הפריט */
function actF(a){const it=a.it,w=it.act||'stand';a.think=0;a.phone=0;a.honk=0;a.talk=0;a.sp=0;a.hop=0;a.y=it.y||0;a.ry=a.k==='o'?0:it.r||0;a.emo=it.emo||'calm';a.jump=w==='jump';if(a.k==='p')a.y=it.y||0;
  if(a.k==='o')return;if(a.k==='v'){a.honk=w==='honk';return}if(a.k==='a'){a.pose=w==='sit'?'sitA':w==='run'?'stand':w;if(w==='run')a.sp=3;return}
  holdF(a,it.hold||(w in HOLDA?HOLDA[w]:'')||CHARS[a.ch].hd||'');
  if(w==='think')a.think=1;if(w==='phone')a.phone=1;a.pose={think:'stand',phone:'stand',sing:'standsing',build:'hammer',pet:'crouch'}[w]||w;if(w==='sit'&&!(it.y>.05))a.y=-.42*a.m.s}
function makeF(it){const c=it.k[0]==='c',ch=c?it.k.slice(2):'',m0=takeM(it),S=it.s||1,m={...m0,h:m0.h*S,s:m0.s*S,src:m0};const a={id:it.id,it,ch,n:it.n||CATA[it.k].n,m,k:c?CHARS[ch].k:'o',x:it.x,y:it.y||0,z:it.z,ry:it.r||0,emo:it.emo||'calm',pose:'stand',sp:0,ph:(it.id.charCodeAt(0)*7+it.id.charCodeAt(1)*3)%6,cur:{},talk:0,yaw:0,bl:1.5,hop:0,sx:1,fl:1,grow:1,mk:it.k+'|'+(it.txt||'')};m.root.scale.setScalar(m0.bs*S);m.root.visible=true;m.root.traverse(o=>{o.fid=it.id});scene.add(m.root);actors[it.id]=a;actF(a);snap(a);return a}
function dropF(id){const a=actors[id];if(!a)return;holdF(a,'');const h=items['h:'+id];if(h){h.parent&&h.parent.remove(h);delete items['h:'+id]}giveM(a.m.src);delete actors[id]}
/* תנועת חפץ או ציור */
function poseO(a,dt){const r=a.m.root,it=a.it,t=clock+a.ph,s=Math.sin,w=a.sp?'':(it.act||'still');let y=a.y,rz=(it.tl||0)*Math.PI/12,ry=a.k0?0:it.r||0,k=1,x=a.x;
  if(a.sp){if(a.roll){a.rz=(a.rz||0)-a.dx*a.sp*dt*2.2;rz=a.rz}else if(it.k[0]==='e'&&EMI[it.k.slice(2)].g==='an'&&!isSky(it)){y+=Math.abs(s(clock*9))*.13*a.m.h;rz+=s(clock*9)*.07}else if(isSky(it))y+=s(t*3)*.12;else rz+=s(clock*22)*.012}
  if(w==='sway')rz+=s(t*2.4)*.13;if(w==='float')y+=.18+s(t*1.9)*.16;if(w==='hop')y+=Math.abs(s(t*4.2))*.38;if(w==='spin')ry+=clock*2.2;if(w==='shake')rz+=s(t*30)*.035;if(w==='pulse')k=1+s(t*3.4)*.09;if(a.talk){k*=1+s(clock*16)*.018;rz+=s(clock*7)*.03}
  k*=a.grow;const S=a.m.src.bs*(it.s||1)*k;r.position.set(x,y+(a.up||0),a.z);r.rotation.set(0,ry,rz);r.scale.set(S*(it.k[0]==='e'?a.fl*(it.f?-1:1):1),S,S);const sp=r.children[0]&&r.children[0].spin;if(sp)sp.rotation.z=clock*.9}
function afterF(a,dt){if(a.k==='o')return;const r=a.m.root;if(a.jump&&!a.sp&&!a.talk){const u=(clock*1.5+a.ph)%1;a.hop=u>.25?Math.sin((u-.25)/.75*Math.PI)*.42*a.m.s:0}else if(a.jump)a.hop=0;if(a.up)r.position.y+=a.up;const S=a.m.src.bs*(a.it.s||1)*a.grow;r.scale.setScalar(Math.max(.001,S))}
/* מזג אוויר */
const WXS={rain:'cloudy',storm:'cloudy',clouds:'cloudy',fog:'cloudy'};
function weather(sc){const out=set.P.out&&sc.p!=='space';scene.fog=null;if(!out)return;Object.assign(X,{put:o=>{set.g.add(o);return o},fx:f=>fx.push(f),clock:()=>clock});const w=sc.wx||'clear',night=sc.t==='night';
  if(w==='clear'||w==='rainbow'||w==='wind'){if(!night){const g=grp(new T3.Mesh(G('sunb',()=>new T3.SphereGeometry(.7,28,20)),new T3.MeshBasicMaterial({color:'#ffd23f'}))),ra=grp();for(let i=0;i<10;i++){const q=cap(.07,.3,'#ffc21a',0,1.1,0);q.castShadow=false;ra.add(rot(grp(q),0,0,i*.628))}g.add(ra);X.put(at(g,sc.t==='evening'?-5.6:-.9,sc.t==='evening'?3.4:4.9,-14));X.fx((dt,c)=>{ra.rotation.z=c*.25})}}
  if(['clouds','rain','storm'].includes(w))clouds(X);if(w==='rain'||w==='storm')rain(X);if(w==='wind')gust(X,{on:1});if(w==='rainbow')X.put(P3.rainbow());
  if(w==='snow'){const N=260,m=new T3.InstancedMesh(new T3.SphereGeometry(.045,8,6),new T3.MeshBasicMaterial({color:'#ffffff'}),N),p=[],q=new T3.Matrix4();for(let i=0;i<N;i++)p.push([(Math.random()-.5)*15,Math.random()*7,-5+Math.random()*7,Math.random()*6]);m.frustumCulled=false;X.put(m);X.fx((dt,c)=>{for(let i=0;i<N;i++){const a=p[i];a[1]-=dt*.9;if(a[1]<0)a[1]+=7;q.setPosition(a[0]+Math.sin(c+a[3])*.25,a[1],a[2]);m.setMatrixAt(i,q)}m.instanceMatrix.needsUpdate=true})}
  if(w==='fog'){scene.fog=new T3.Fog(night?'#3a4a94':'#dde4ee',7,24)}
  if(w==='storm'){const b=grp(),P0=[[0,5],[-.35,3.9],[.1,3.7],[-.4,2.5],[.02,2.35],[-.5,1]];for(let i=1;i<P0.length;i++){const[p,q]=[P0[i-1],P0[i]],l=Math.hypot(q[0]-p[0],q[1]-p[1]),c=new T3.Mesh(new T3.CylinderGeometry(.05,.05,l,8),new T3.MeshBasicMaterial({color:'#fff3a0'}));c.position.set((p[0]+q[0])/2,(p[1]+q[1])/2,0);c.rotation.z=-Math.atan2(q[0]-p[0],q[1]-p[1]);b.add(c)}b.position.set(3,.4,-7);X.put(b);const I=sun.intensity;/* הבזק אחד עדין בכל כמה שניות */X.fx((dt,c)=>{const u=c%6.5,on=u>3&&u<3.45;b.visible=on;sun.intensity=on?I*1.35:I;if(u<dt)b.position.x=-4+((c*7)%9)})}}
function loadF(sc,edit){clearAll();for(const k in actors)delete actors[k];fsc=sc;fEdit=!!edit;speakers=[];narr.v=null;narr.until=0;makeSet.extra=1;const out=PLACES[sc.p].out,tm=out&&WXS[sc.wx]&&['morning','noon'].includes(sc.t)?'cloudy':sc.t;set=makeSet(sc.p,tm);makeSet.extra=0;scene.add(set.g);scene.background=set.bg;light(tm);weather(sc);foc.free=1;sc.it.forEach(makeF);foc.x=foc.cx=0;foc.y=foc.cy=1.45;foc.w=foc.cw=8.8;update(.001)}
/* עדכון בזמן העריכה בלי לבנות את כל הסצנה */
function syncF(sc){fsc=sc;for(const id in actors)if(!sc.it.some(i=>i.id===id&&actors[id].mk===i.k+'|'+(i.txt||'')))dropF(id);for(const it of sc.it){let a=actors[it.id];if(!a){a=makeF(it);a.pop=.35;continue}a.it=it;a.n=it.n||CATA[it.k].n;const S=it.s||1;a.m.h=a.m.src.h*S;a.m.s=a.m.src.s*S;a.x=it.x;a.z=it.z;actF(a)}}
function selF(id){if(!ring){ring=new T3.Mesh(new T3.RingGeometry(.82,1,44),new T3.MeshBasicMaterial({color:'#ffd23f',side:2,transparent:true,opacity:.95,depthTest:false}));ring.rotation.x=-Math.PI/2;ring.renderOrder=9}ring.sel=id;if(id&&actors[id])scene.add(ring);else scene.remove(ring)}
function pickF(u,v){cam.updateMatrixWorld();rayc.setFromCamera(ndc.set(u*2-1,1-v*2),cam);const hit=rayc.intersectObjects(Object.values(actors).map(a=>a.m.root),true)[0];if(hit){let o=hit.object;while(o&&!o.fid)o=o.parent;if(o)return o.fid}
  let best=null,bd=.075;for(const a of Object.values(actors)){pv.set(a.x,a.y+a.m.h*.5,a.z).project(cam);const d=Math.hypot((pv.x+1)/2-u,(1-pv.y)/2-v);if(d<bd){bd=d;best=a.id}}return best}
/* מיקום הסמן על הקרקע, או על קיר דמיוני לפריטים שבאוויר */
function rayF(u,v,it,sky){rayc.setFromCamera(ndc.set(u*2-1,1-v*2),cam);if(sky)plG.set(pv.set(0,0,1),-it.z);else plG.set(pv.set(0,1,0),-(it.y||0));const p=new T3.Vector3(),h=rayc.ray.intersectPlane(plG,p);if(sky)return h?{x:p.x,y:p.y}:null;if(!h||p.z<-6){plG.set(pv.set(0,0,1),6);if(!rayc.ray.intersectPlane(plG,p))return null;p.z=-6}return{x:p.x,z:p.z}}
const projF=i=>{cam.updateMatrixWorld();pv.set(i.x,i.y||0,i.z).project(cam);return[(pv.x+1)/2,(1-pv.y)/2]};
/* ההקרנה */
function*walkF(a,x,z,sp){const y0=a.y;a.jump=0;if(a.k!=='o'){if(a.k==='p'&&['sit','sleep','fall'].includes(a.pose)&&a.y<0)a.y=0;a.pose='stand';a.look=null}a.roll=/^e:(⚽|🏀|🏐|🎾|🏈|⚾|🪀)/u.test(a.it.k);a.sp=sp;let g=0;while(g++<3000){const dt=yield,dx=x-a.x,dz=z-a.z,d=Math.hypot(dx,dz),st=sp*dt;if(d<=st+.01){a.x=x;a.z=z;break}a.dx=dx/d;a.x+=dx/d*st;a.z+=dz/d*st;if(a.k==='v'){a.dir=Math.sign(dx)||1;a.ry=a.dir>0?0:Math.PI}else if(a.k==='o'){if(Math.abs(dx)>.05&&['an','vh'].includes(EMI[a.it.k.slice(2)]?.g))a.fl=(dx>0?-1:1)*(a.it.f?-1:1)}else a.ry=Math.atan2(dx,dz)}a.sp=0;a.y=y0<0?0:y0}
function*itemF(a,st){const it=a.it,sp=(a.k==='v'?3.4:1.9)*(it.run?1.8:1),an=it.an||'';
  if(an==='pop'){let t=0;yield*wait(st.pop);while(t<.4){t+=yield;const u=Math.min(1,t/.4);a.grow=Math.max(.001,u<.7?u/.7*1.12:1.12-.12*(u-.7)/.3)}a.grow=1}
  else if(an==='drop'){let v=0;while(a.up>0){const dt=yield;v+=dt*9;a.up=Math.max(0,a.up-v*dt)}a.up=0}
  else if(an==='left'||an==='right'){yield*walkF(a,it.x,it.z,Math.max(sp,2.2));actF(a);if(a.k==='o')a.fl=1}
  a.here=1;if(!it.to)return;
  if(it.w==='e')while(!st.talked)yield;else yield*wait(+it.w||.4);
  if(it.to==='R'||it.to==='L')yield*walkF(a,it.to==='R'?9.5:-9.5,it.z,sp);
  else{const o=actors[it.to];if(o){const s=a.x>=o.x?1:-1,big=(q)=>q.k==='v'?q.m.len:q.k==='o'?Math.min(1.6,q.m.h*.36):.36*q.m.s;yield*walkF(a,o.x+s*(big(o)+big(a)+.3),Math.min(2,o.z+(o.k==='o'&&o.m.h>2?1:.05)),sp);const y=a.y;actF(a);if(it.act!=='sit')a.y=Math.max(0,y);if(a.k==='p'||a.k==='a')a.ry=-s*.8;return}}
  if(it.to!=='R'&&it.to!=='L')actF(a)}
function*talkF(sc,st){yield*wait(.5);let n=0;for(const l of sc.l){const x=(l.x||'').trim();if(!x)continue;cb.line&&cb.line(n++);
    if(l.c==='_n'){yield*narrDone();cb.caption(x);narr.v=cb.voice&&cb.voice(x,null,l);narr.until=clock+(words(x)*.42+1)*(narr.v?2.2:1);yield*narrDone();cb.caption('');continue}
    const a=actors[l.c];if(!a)continue;let t=0;while(!a.here&&t<6)t+=yield;if(l.e)a.it={...a.it,emo:l.e};a.emo=l.e||a.emo;const r0=a.ry,po=a.pose;if(a.k==='o')a.emo=a.emo||'calm';yield*say(l,a);for(const o of Object.values(actors))o.look=null;if(!a.sp){const z=a.y;a.pose=po;a.ry=r0;if(!a.moved)actF(a);if(a.it.act!=='sit')a.y=z}}
  yield*narrDone();cb.caption('');st.talked=1}
function*runF(sc){loadF(sc,false);const st={pop:0,talked:0};let n=0;for(const a of Object.values(actors)){const an=a.it.an;if(an==='pop')a.grow=.001;if(an==='drop')a.up=5.5;if(an==='left')a.x=-9;if(an==='right')a.x=9}update(.001);
  const gs=Object.values(actors).map(a=>{const s2={get pop(){return .3+(n++)*.25},get talked(){return st.talked}};return itemF(a,s2)});let live=[talkF(sc,st),...gs].filter(g=>!g.next().done),t=0;while(live.length||t<3.2){const dt=yield;t+=dt;live=live.filter(g=>!g.next(dt).done);if(t>150)break}foc.x=0;foc.w=8.8;foc.y=1.45;yield*wait(1.2)}
function*filmF(f,only){const ps=only==null?f.parts.map((p,i)=>i):[only];if(only==null){loadF(f.parts[0],false);cb.part(-1);cb.card('title');yield*wait(2.6);cb.card('')}
  for(const i of ps){cb.part(i);cb.fade(1);yield*wait(.35);const g=runF(f.parts[i]);g.next();cb.fade(0);let r;while(!(r=g.next(yield)).done);}cb.part(-1);cb.card(only==null?'end':'done')}
function size(w,h){const p=Math.min(2,devicePixelRatio||1);R.setPixelRatio(p);R.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix()}
function update(dt){
  if(!paused){clock+=dt;for(const f of fx)f(dt,clock);for(const k in actors){const a=actors[k];if(!fsc){pose(a,dt);continue}if(a.pop>0){a.pop-=dt;a.grow=Math.max(.05,1-a.pop/.35)}else if(fEdit)a.grow=1;if(a.k==='o')poseO(a,dt);else{pose(a,dt);afterF(a,dt)}}if(ring&&ring.sel&&actors[ring.sel]&&fsc){const a=actors[ring.sel],q=a.k==='v'?a.m.len*1.15:a.k==='o'?Math.max(.35,Math.min(2.2,a.m.h*.55)):.55*a.m.s;ring.position.set(a.x,Math.max(.03,a.it.y||0)+.02,a.z);ring.scale.setScalar(q*(1+Math.sin(clock*4)*.03))}for(const k in actors)if(actors[k].by)pose(actors[k],0);
    if(set&&set.g.rain){const p=set.g.rain.geometry.attributes.position;for(let i=0;i<p.count;i++){let y=p.getY(i)-dt*7;if(y<0)y+=7;p.setY(i,y)}p.needsUpdate=true}}
  const r=cb.still?99:2.6;foc.cx=ease(foc.cx,foc.x,r,dt);foc.cy=ease(foc.cy,foc.y,r,dt);foc.cw=ease(foc.cw,foc.w,r,dt);
  foc.cap=ease(foc.cap||0,cb.capOn&&cb.capOn()?foc.cw*.045:0,r,dt);
  const A=cam.aspect,w=A<1?Math.min(foc.cw,2.2+foc.cw*.42):foc.cw,d=Math.max(w/(2*Math.tan(.2618)*A),(foc.cw<5?3.5:4.4)/(2*Math.tan(.2618)));
  cam.position.set(foc.cx*.92,foc.cy+.75+d*.05,.4+d);cam.lookAt(foc.cx,foc.cy+(A<1?.15:0)-(foc.cap||0),0)}
function tick(dt){dt=Math.min(dt,.05);if(gen&&!paused){const r=gen.next(dt);if(r.done)gen=null}update(dt);bubbles()}
const V=new T3.Vector3();
function bubbles(){cb.bubble(speakers.map(b=>{const a=b.a;V.set(a.x,a.y+a.m.h*(a.k==='v'?1:1.06)+.06,a.z).project(cam);return{x:(V.x+1)/2,y:(1-V.y)/2,t:b.x,n:b.n,th:b.th,who:a.n}}))}
const render=()=>R.render(scene,cam);
function thumb(kind,id,w,h,ctx){const e=kind==='c';if(kind==='i'){clearAll();set={g:grp(),P:{out:1,spots:{}}};scene.background=new T3.Color('#dbe6fa');light('noon');const o=id[0]==='t'?text3(id.slice(2),''):CATA[id].f(),b=new T3.Box3().setFromObject(o),c=b.getCenter(new T3.Vector3()),z=b.getSize(new T3.Vector3()),q=Math.max(z.x*.78*h/w,z.y,.4)*1.18;set.g.add(o);scene.add(set.g);cam.aspect=w/h;cam.position.set(c.x+q*.35,c.y+q*.35,c.z+z.z/2+q*1.95);cam.lookAt(c.x,c.y,c.z)}else if(e){clearAll();set={g:grp(),P:{out:1,spots:{}}};scene.background=new T3.Color('#dbe6fa');const a=add(id,'');a.z=0;a.ry=a.k==='v'?-.5:-.25;a.emo='happy';snap(a);light('noon');clock=1.3;a.ph=0;a.bl=2;pose(a,.01);cam.aspect=w/h;const v=a.k==='v',an=a.k==='a',q=v?Math.max(.8,a.m.len/1.45):an?a.m.s:1;cam.position.set(0,v?1.5*q:an?.75*q:a.m.h*.8,v?7*q:an?2.9*q:a.m.s>1.1?3.5:3);cam.lookAt(0,v?.75:an?.5*q:a.m.h*.7,0)}
  else{clearAll();makeSet.extra=1;set=makeSet(id,'noon');makeSet.extra=0;scene.add(set.g);scene.background=set.bg;light('noon');cam.aspect=w/h;cam.position.set(0,2.4,11);cam.lookAt(0,1.6,0)}
  cam.updateProjectionMatrix();R.setPixelRatio(1);R.setSize(w,h,false);render();ctx.drawImage(R.domElement,0,0,w,h)}
return{init,use(c){cb=c},load,size,tick,render,scene(sc){scn(sc);paused=false;gen=runScn(sc)},thumb,free:{load:loadF,sync:syncF,sel:selF,pick:pickF,ray:rayF,proj:projF,sky:isSky},play(f,only){gen=f.free?filmF(f,only):film(f,only);paused=false},stop(){gen=null;paused=false;speakers=[];narr.until=0},get playing(){return!!gen},get paused(){return paused},pause(p){paused=p},dbg:()=>({actors,foc,clock,items})}
})();

/* 25 הסצנות של "במאי הסרט". הסדר זהה ל-FILMS שבתוכנה */
const pop=(X,o,d=.45,s=1)=>{let t=0;o.scale.setScalar(.001);X.fx(dt=>{if(t<d){t+=dt;const u=Math.min(1,t/d);o.scale.setScalar(Math.max(.001,s*(u<.7?u/.7*1.15:1.15-.15*(u-.7)/.3)))}});return o};
const mark=(X,c,k,dur=1.9)=>{const o=X.put(k==='?'?P3.quest():P3.excl()),a=X.A[c];let t=0;X.fx((dt,cl)=>{t+=dt;const u=Math.min(1,t/.25),v=t>dur?Math.max(.001,1-(t-dur)/.25):1;o.position.set(a.x+a.m.s*.42,a.y+a.m.h+.12+Math.abs(Math.sin(cl*5))*.06,a.z);o.scale.setScalar(Math.max(.001,1.15*u*v));o.visible=t<dur+.25})};
const hearts=(X,x,y,z=.3,n=7)=>{for(let i=0;i<n;i++){const o=X.put(P3.heart(['#e8384f','#ffb52e','#ef5da8'][i%3]));let t=-i*.33;X.fx((dt,cl)=>{t+=dt;const u=((t%2.4)+2.4)%2.4/2.4,on=t>0;o.visible=on;o.position.set(x+Math.sin(i*2.4)*1.1+Math.sin(cl*2+i)*.08,y+u*1.5,z-.2);o.scale.setScalar(Math.max(.001,Math.sin(u*Math.PI)*1.15));o.rotation.y=Math.sin(cl*2+i)*.5})}};
const flyer=(X,o,path,flap=16)=>{X.put(o);X.fx((dt,c)=>{const p=path(c,dt);o.visible=!!p;if(!p)return;o.rotation.y=p[3]!=null?p[3]:Math.atan2(p[0]-(o.px??p[0]-.01),p[2]-(o.pz??p[2]));o.px=p[0];o.pz=p[2];o.position.set(p[0],p[1],p[2]);if(o.tilt){o.rotation.set(.95,Math.sin(c)*.5,Math.sin(c*1.3)*.3)}const a=p[4]?0.15:Math.sin(c*flap)*.85;o.W[0].rotation.z=-a;o.W[1].rotation.z=a});return o};
const butterfly=(X,x,y,z)=>flyer(X,P3.fly(),c=>[x+Math.sin(c*.8)*1.5,y+Math.sin(c*2.3)*.28,z+Math.cos(c*.8)*.35],20);
/* כלי תחבורה שעוברים בכביש */
const traffic=(X,id,delay=0,dir=1,sp=3)=>{const v=build2(id);X.put(v.root);v.root.position.z=-1.45;v.root.rotation.y=dir>0?0:Math.PI;let x=-dir*(5.5+delay*sp);X.fx((dt,c)=>{x+=dir*sp*dt;if(dir*x>11)x=-dir*11;v.root.position.set(x,Math.abs(Math.sin(c*15))*.015,-1.45);v.W.forEach(([g,r])=>g.rotation.z-=sp*dt/r)})};
const build2=id=>{const v=vehicle(id,CHARS[id]);v.add=0;return v};
const rain=(X,on=true)=>{const N=170,m=new T3.InstancedMesh(new T3.CapsuleGeometry(.011,.2,3,6),new T3.MeshBasicMaterial({color:'#e9f6ff',transparent:true,opacity:.85}),N),p=[],q=new T3.Matrix4();for(let i=0;i<N;i++)p.push([(Math.random()-.5)*15,Math.random()*7,-4.5+Math.random()*6.5]);m.frustumCulled=false;X.put(m);const st={on:on?1:0};X.fx(dt=>{m.visible=st.on>0;if(!m.visible)return;m.count=Math.round(N*Math.min(1,st.on));for(let i=0;i<N;i++){const a=p[i];a[1]-=dt*8;if(a[1]<0)a[1]+=7;q.setPosition(a[0],a[1],a[2]);m.setMatrixAt(i,q)}m.instanceMatrix.needsUpdate=true;if(st.up)st.on=Math.min(1,st.on+dt*.6)});return st};
const clouds=X=>[[-5,4.3,-7,1.3],[-1.2,4.7,-8,1.6],[2.8,4.2,-7,1.4],[6,4.8,-8,1.6]].map(([x,y,z,s],i)=>{const g=grp(sph(.6,'#7f8da3',0,0,0),sph(.46,'#93a0b5',.6,-.08,0),sph(.44,'#93a0b5',-.6,-.1,0));X.put(at(g,x,y,z,0,s));return{g,x,i}});
const umb=(X,c,side=1)=>{const o=ITEM3.umbrella();X.put(o);const a=X.A[c];X.fx((dt,cl)=>{o.position.set(a.x+side*.36,a.y+.72*a.m.s+Math.abs(Math.sin(cl*8))*(a.sp?.03:0),a.z+.12);o.rotation.z=-.04*side;o.scale.setScalar(1.35)});o.traverse(m=>m.castShadow=false);return o};
const bagOn=(X,c,col='#e4572e')=>X.wear(c,P3.bag(col));
const step=function*(X,t){yield*X.wait(t)};
const grow=(X,o,delay,d,s=1)=>{let t=-delay;o.scale.setScalar(.001);X.fx((dt,c)=>{t+=dt;const u=Math.max(.001,Math.min(1,t/d));o.scale.setScalar(s*(1-Math.pow(1-u,3)));o.rotation.z=Math.sin(c*1.7+o.position.x*2)*.045});return o};
const gust=(X,st)=>{for(let i=0;i<6;i++){const m=mesh(new T3.TubeGeometry(new T3.CatmullRomCurve3([0,1,2,3,4,5].map(k=>new T3.Vector3(k*.5,Math.sin(k*1.3)*.16,0))),24,.022,6),new T3.MeshBasicMaterial({color:'#eaf2ff',transparent:true,opacity:.75}));m.castShadow=false;X.put(m);let x=-9-i*2.6;X.fx(dt=>{m.visible=st.on;if(!st.on)return;x+=dt*8.5;if(x>9)x=-9-i;m.position.set(x,.7+i*.42,1.35-(i%3)*.5)})}
  for(let i=0;i<14;i++){const l=X.put(sph(.09,i%2?'#4fb04a':'#e0a030',0,0,0,1.3,.25,.7));let x=-8-i*1.1;X.fx((dt,c)=>{l.visible=st.on;if(!st.on)return;x+=dt*(6+i%4);if(x>9)x=-9;l.position.set(x,.5+(i%7)*.4+Math.sin(c*5+i)*.25,.4+(i%4)*.35);l.rotation.set(c*6+i,c*5,c*4)})}};
const sukkah=(X,x=0,z=-1.35)=>{const s=P3.sukkah();X.put(at(s,x,0,z));return s};
const sway=(X,s,st)=>X.fx((dt,c)=>s.orn.forEach((o,i)=>{if(o.fall)return;const w=st.on?st.on:.06;o.rotation.z=Math.sin(c*(st.on?9:1.8)+i)*w;o.rotation.x=Math.cos(c*(st.on?7:1.5)+i)*w*.6}));
const drops=(X,c)=>{const N=12,a=X.A[c],ds=[];for(let i=0;i<N;i++)ds.push([X.put(sph(.032,'#4aa8ef',0,-5,0,1,1.4,1)),i/N]);const st={on:false};X.fx(dt=>ds.forEach((d,i)=>{d[1]+=dt*1.7;if(d[1]>1)d[1]-=1;const u=d[1];d[0].visible=st.on;d[0].position.set(a.x+st.dx+(i%3-1)*.05+u*st.dx*.35,.95-u*u*.85,a.z+st.dz+(i%4-1.5)*.05)}));return st};
const seedRow=(X,xs)=>xs.map(x=>{const o=X.put(sph(.05,'#e8c98a',x,.16,-.55,1,.7,1.5));o.visible=false;return o});
const FILM3=[
/* 1. החתול על העץ */
[
 {p:'garden',t:'noon',who:{yossi:[-6.5,.7,'happy']},set(X){X.put(house(-.9,-5.6,'#ffd98a','#d8583c',1.15));butterfly(X,1.2,2.15,-.2)},*go(X){yield*X.go('yossi',-1.3,.6,2.1);X.A.yossi.look=.7;yield*X.wait(.9);yield*X.do('yossi','go','flowers');yield*X.do('yossi','look','flowers');yield*X.go('yossi',1.4,.6,2);yield*X.do('yossi','wave')}},
 {p:'garden',t:'noon',who:{yossi:[-6,.6,'happy'],cat:[2,-2.6,'scared',{on:'tree'}]},*go(X){yield*X.go('yossi',-.9,.6,2.2);yield*X.say('cat','מיאו! מיאו!');X.A.yossi.emo='surprised';mark(X,'yossi','?');X.focus([X.A.yossi],4.4);yield*X.wait(1.5);X.focus([X.A.cat],3.6);yield*X.wait(1.7);X.A.yossi.emo='worried';mark(X,'yossi','!');yield*X.do('yossi','point','cat')}},
 {p:'garden',t:'noon',who:{yossi:[6.3,.7,'worried'],aba:[-6.8,-.9,'calm']},set(X){X.put(house(-3.1,-3.1,'#ffd98a','#d8583c',1.35));const l=P3.ladder(2.3);l.rotation.set(Math.PI/2,0,0);l.position.set(.36,.3,-1.05);X.wear('aba',l)},*go(X){yield*X.go('yossi',.4,.7,3.7);X.A.yossi.ry=-.9;yield*X.say('yossi','אבא! אבא!');X.A.yossi.pose='stand';X.A.aba.emo='worried';yield*X.all(X.go('aba',-1.5,.35,2.5),(function*(){yield*X.wait(.8);X.A.yossi.ry=-.7})());X.A.yossi.emo='happy';X.focus([X.A.aba,X.A.yossi],5.2);yield*X.wait(.7);yield*X.all(X.go('yossi',6.8,.7,3.2),X.go('aba',5.6,.35,2.7))}},
 {p:'garden',t:'noon',who:{yossi:[3.7,.7,'worried'],aba:[-6,.5,'calm'],cat:[2,-2.6,'scared',{on:'tree'}]},*go(X){X.A.yossi.ry=-.7;yield*X.do('aba','climb','tree');yield*X.do('aba','pick','cat',{e:'happy'});X.A.cat.emo='calm';yield*X.do('aba','down');X.A.yossi.emo='happy';hearts(X,X.A.aba.x,1.9,.6,4);X.foc.x=2.2;X.foc.w=5.4;X.foc.y=1.5;X.foc.lock=1;yield*X.do('yossi','jump')}},
 {p:'garden',t:'noon',who:{aba:[1.5,.35,'happy'],yossi:[-1.6,.7,'happy'],cat:[1.5,.6,'happy']},set(X){X.A.aba.carry=X.A.cat;X.put(at(P3.bowl(),.9,0,1.15))},*go(X){yield*X.wait(.6);yield*X.do('aba','put','cat');X.A.cat.x=.35;X.A.cat.z=.75;X.A.cat.ry=-.5;yield*X.go('yossi',-.45,.72,1.8);X.A.yossi.ry=.95;X.A.yossi.pose='pet';X.focus([X.A.yossi,X.A.cat],3.9);yield*X.wait(1);hearts(X,.2,1.5);yield*X.wait(1.9);X.foc.w=5.6;X.foc.y=1.35;X.A.aba.pose='clap';yield*X.wait(1.6);X.A.aba.pose='stand';X.A.yossi.pose='stand';yield*X.do('cat','jump')}}
],
/* 2. המטרייה של דני */
[
 {p:'street',t:'morning',who:{dani:[-1.6,-2.3,'happy']},set(X){bagOn(X,'dani');traffic(X,'bus',1.6,1,3.2)},*go(X){yield*X.go('dani',-1.4,.5,1.9);X.A.dani.ry=0;yield*X.do('dani','wave');yield*X.go('dani',2.6,.7,2);yield*X.go('dani',7,.7,2.2)}},
 {p:'street',t:'cloudy',who:{dani:[-4,.7,'calm']},set(X){bagOn(X,'dani');X.cl=clouds(X);X.cl.forEach(c=>{c.g.position.x+=c.i%2?9:-9;X.fx(dt=>{c.g.position.x+=(c.x-c.g.position.x)*dt*1.1})});X.r=rain(X,false);X.pd=[P3.puddle(-1.9,1.2,.7),P3.puddle(1.9,.7,.85),P3.puddle(.2,1.6,.5)].map(X.put);X.pd.forEach(p=>p.visible=false);traffic(X,'car',2.5,-1,3.6)},*go(X){yield*X.go('dani',0,.6,1.9);X.A.dani.emo='surprised';X.A.dani.ry=.3;X.foc.x=0;X.foc.w=6.4;X.foc.y=1.75;yield*X.wait(1.3);X.r.on=.12;X.r.up=1;mark(X,'dani','!');yield*X.wait(1);X.pd.forEach((p,i)=>{p.visible=true;const s=p.scale.clone();let t=0;X.fx(dt=>{t=Math.min(1,t+dt*.7);p.scale.set(s.x*t+.001,s.y*t+.001,1)})});X.A.dani.emo='worried';X.A.dani.pose='cover';X.focus([X.A.dani],5);yield*X.wait(2.4)}},
 {p:'street',t:'cloudy',who:{moshe:[2.7,.6,'sad'],dani:[-6,.7,'calm']},set(X){clouds(X);rain(X);X.put(P3.puddle(-.6,1.4,.8));bagOn(X,'moshe','#2fa566');umb(X,'dani',1);X.A.dani.hold='umbrella';traffic(X,'bus',.4,1,3.4)},*go(X){X.A.moshe.pose='cover';X.foc.x=X.A.moshe.x-.5;X.foc.w=5;yield*X.wait(2);yield*X.go('dani',.9,.7,2.3);X.A.dani.ry=.8;X.A.moshe.pose='stand';X.A.moshe.ry=-.7;X.A.moshe.emo='surprised';X.focus([X.A.dani,X.A.moshe],4.4);yield*X.say('dani','שלום משה!');yield*X.wait(.4)}},
 {p:'street',t:'cloudy',who:{dani:[-.7,.6,'happy'],moshe:[1.3,.6,'sad']},set(X){clouds(X);rain(X);X.put(P3.puddle(-1.8,1.3,.8));bagOn(X,'moshe','#2fa566');umb(X,'dani',1);X.A.dani.hold='umbrella';traffic(X,'car',1.5,1,3.6)},*go(X){X.A.dani.ry=.8;X.A.moshe.ry=-.7;yield*X.say('dani','בוא, יש מקום!');X.A.moshe.emo='happy';yield*X.go('moshe',.12,.62,1.5);X.A.moshe.ry=-.3;X.A.dani.ry=.3;X.focus([X.A.dani,X.A.moshe],4);yield*X.wait(1);yield*X.all(X.go('dani',2.7,.6,1.3),X.go('moshe',3.52,.62,1.3))}},
 {p:'schoolst',t:'noon',who:{dani:[-6.4,.55,'happy'],moshe:[-5.3,.75,'happy']},set(X){X.put(P3.school(.8,-4.4,1.1));const r=X.put(P3.rainbow());pop(X,r,1.2);bagOn(X,'dani');bagOn(X,'moshe','#2fa566');X.put(P3.puddle(-3,1.4,.6));traffic(X,'bus',1,1,3)},*go(X){yield*X.all(X.go('dani',.1,.55,2.2),X.go('moshe',1.2,.75,2.2));X.A.dani.ry=.6;X.A.moshe.ry=-.6;X.focus([X.A.dani,X.A.moshe],5);hearts(X,.65,1.7);X.foc.x=.65;X.foc.w=5.2;X.foc.lock=1;yield*X.all(X.do('dani','wave'),X.do('moshe','clap'));yield*X.all(X.do('dani','jump'),X.wait(1))}}
],
/* 3. הכלב האבוד */
[
 {p:'schoolst',t:'noon',who:{yaakov:[-1.8,.6,'happy']},set(X){X.put(P3.school(-3.6,-4.5,1));X.put(house(3.8,-4.6,'#a9d3ff','#3f6fc4',1.1));bagOn(X,'yaakov','#2f7fe0');traffic(X,'bus',.3,1,3.4);traffic(X,'car',4.2,1,3.4)},*go(X){yield*X.do('yaakov','wave');yield*X.go('yaakov',2.2,.6,1.9);yield*X.go('yaakov',7,.6,2)}},
 {p:'street',t:'cloudy',who:{dog:[-1.55,.35,'sad'],yaakov:[6.4,.6,'calm']},set(X){bagOn(X,'yaakov','#2f7fe0');X.A.dog.pose='sitA';X.A.dog.ry=.25},*go(X){X.focus([X.A.dog],4.2);yield*X.wait(2.2);yield*X.go('yaakov',2,.6,2);X.A.yaakov.ry=-.9;X.A.yaakov.emo='surprised';mark(X,'yaakov','?');X.focus([X.A.yaakov,X.A.dog],5.6);yield*X.wait(1.6);X.A.yaakov.emo='worried';yield*X.go('yaakov',-.3,.6,1.7);X.A.yaakov.ry=-.95;X.focus([X.A.yaakov,X.A.dog],4.2);yield*X.wait(1.4)}},
 {p:'street',t:'cloudy',who:{dog:[-.75,.55,'worried'],yaakov:[.65,.55,'worried']},set(X){bagOn(X,'yaakov','#2f7fe0');X.A.dog.pose='sitA';X.A.dog.ry=.5;traffic(X,'car',4,-1,3.6);X.tag=X.put(at(P3.tag(),-.05,1.5,1.7));X.tag.visible=false},*go(X){X.A.yaakov.ry=-.9;X.A.yaakov.pose='pet';X.focus([X.A.dog,X.A.yaakov],3.6);yield*X.wait(1.5);X.tag.visible=true;pop(X,X.tag,.5);X.foc.w=4.2;yield*X.wait(2.8);X.tag.visible=false;X.A.yaakov.pose='stand';X.A.yaakov.ry=-.25;X.hold('yaakov','phone');X.A.yaakov.phone=1;X.A.yaakov.emo='happy';yield*X.wait(.5);yield*X.say('yaakov','מצאתי את הכלב שלך!');X.A.dog.emo='happy';yield*X.wait(.7)}},
 {p:'street',t:'noon',who:{man:[-7,.4,'worried'],dog:[.7,.6,'calm'],yaakov:[2.4,.55,'calm']},set(X){bagOn(X,'yaakov','#2f7fe0');traffic(X,'bus',2,1,3.2)},*go(X){X.A.dog.ry=-.8;X.A.yaakov.ry=-.7;yield*X.wait(.4);X.A.dog.emo='happy';yield*X.all(X.go('man',-1.1,.5,3.8),(function*(){yield*X.wait(.7);X.A.man.emo='happy';yield*X.go('dog',-.35,.6,2.2);X.A.dog.ry=-1.2})());X.A.man.ry=1.1;X.A.man.pose='pet';X.focus([X.A.man,X.A.dog],3.8);hearts(X,-.6,1.8);yield*X.wait(1.6);X.A.dog.by=X.A.man;X.A.man.carry=X.A.dog;X.A.man.pose='stand';X.A.man.ry=.3;X.A.yaakov.emo='happy';X.focus([X.A.man,X.A.yaakov],5.2);X.A.yaakov.pose='clap';yield*X.wait(2.2)}},
 {p:'street',t:'evening',who:{man:[-1.5,.5,'happy'],dog:[-.25,.8,'happy'],yaakov:[1.2,.55,'happy']},set(X){bagOn(X,'yaakov','#2f7fe0');traffic(X,'car',3,1,3.2)},*go(X){X.A.man.ry=.8;X.A.yaakov.ry=-.8;X.A.dog.ry=.4;yield*X.say('man','תודה רבה!');hearts(X,-.2,1.5,.6,5);yield*X.do('dog','jump');X.A.dog.pose='stand';yield*X.all(X.go('man',-6.6,.5,1.9),X.go('dog',-5.6,.85,1.95),(function*(){yield*X.wait(.6);X.A.yaakov.ry=-.8;X.A.yaakov.pose='wave';X.foc.x=0;X.foc.w=6.2;yield*X.say('yaakov','להתראות!')})())}}
],
/* 4. הזרעים של סבא */
[
 {p:'field',t:'morning',who:{saba:[-2.2,.35,'happy'],menachem:[2.4,.35,'happy']},set(X){X.put(P3.fence());X.put(P3.soil());X.hold('saba','basket');X.sd=seedRow(X,[-2.4,-1.8,-1.2,-.6,0,.6]);butterfly(X,2.6,1.9,-.6);X.w=drops(X,'menachem')},*go(X){X.hold('menachem','can');yield*X.wait(.5);X.A.saba.pose='sow';X.A.saba.ry=2.5;for(let i=0;i<6;i++){X.sd[i].visible=true;pop(X,X.sd[i],.3);X.A.saba.x=-2.2+i*.42;X.foc.x=X.A.saba.x*.6+.4;X.foc.w=6;yield*X.wait(.42)}X.A.saba.pose='stand';X.A.saba.ry=.7;yield*X.go('menachem',1.55,.45,1.7);X.A.menachem.ry=-2;X.A.menachem.pose='water';X.w.dx=-.62;X.w.dz=-.35;X.w.on=true;X.focus([X.A.saba,X.A.menachem],4.8);yield*X.wait(2.6);X.w.on=false;X.A.menachem.pose='stand';X.A.menachem.ry=-.5;yield*X.wait(.6)}},
 {p:'field',t:'noon',who:{menachem:[6.6,.5,'calm']},set(X){X.put(P3.fence());X.put(P3.soil());X.sd=seedRow(X,[-2.4,-1.8,-1.2,-.6,0,.6]);X.sd.forEach(o=>o.visible=true);X.b=['#2f7fe0','#e4572e','#7b4fd0','#2f7fe0'].map((c,i)=>{const t=[-2.1,-.9,.3,-1.5][i],z=[-.45,-.4,-.5,-1.25][i];return flyer(X,P3.bird(c),cl=>{const u=Math.min(1,Math.max(0,(cl-.4-i*.35)/2.2)),e=1-Math.pow(1-u,2),L=u>=1;return[-7+i*.6+(t+7-i*.6)*e,4.4+(.28-4.4)*e+(L?Math.abs(Math.sin(cl*4+i))*.05:Math.sin(cl*3+i)*.15*(1-u)),z,L?.6*(i%2?-1:1):Math.PI/2,L]})});X.fx((dt,c)=>X.b.forEach((b,i)=>{b.rotation.x=c>3.2+i*.3?Math.max(0,Math.sin(c*7+i*2))*.75:0}))},*go(X){X.foc.x=-.8;X.foc.w=6;yield*X.wait(3.3);X.focus([{x:-1,y:.2}],4.2);X.foc.y=1;yield*X.wait(1);X.sd[1].visible=false;yield*X.wait(.7);X.sd[3].visible=false;yield*X.wait(.6);yield*X.go('menachem',2.4,.5,2.6);X.A.menachem.emo='surprised';X.A.menachem.ry=-.9;mark(X,'menachem','!');X.foc.x=.7;X.foc.w=6.2;yield*X.wait(1.2);X.A.menachem.emo='worried';yield*X.wait(1.2)}},
 {p:'field',t:'noon',who:{saba:[-1.5,.4,'calm'],menachem:[2.2,.4,'calm']},set(X){X.put(P3.fence());X.put(P3.soil());X.sc=X.put(at(P3.scarecrow(),.2,0,-.35,0,1.12));['shirt','head','hat'].forEach(k=>X.sc[k].visible=false);X.hold('saba','hammer');X.hold('menachem','shirt');X.h=X.put(at(ITEM3.strawhat(),1.5,.03,1.1));traffic2(X)},*go(X){X.A.saba.ry=1.1;X.A.saba.pose='hammer';X.focus([X.A.saba,{x:.4}],4.6);yield*X.wait(1.9);X.A.saba.pose='stand';yield*X.go('menachem',1.15,.1,1.7);X.A.menachem.ry=-1.7;X.A.menachem.pose='give';yield*X.wait(.6);X.I.shirt.visible=false;X.sc.shirt.visible=true;pop(X,X.sc.shirt,.4);yield*X.wait(.5);X.sc.head.visible=true;pop(X,X.sc.head,.4);yield*X.wait(.5);X.h.visible=false;X.A.menachem.pose='reach';X.sc.hat.visible=true;pop(X,X.sc.hat,.4);yield*X.wait(1);X.A.menachem.pose='stand';X.A.menachem.x=1.5;X.A.menachem.ry=-.4;X.A.menachem.emo=X.A.saba.emo='happy';X.A.saba.ry=.4;X.foc.x=.2;X.foc.w=5.6;X.foc.y=1.4;X.foc.lock=1;yield*X.do('menachem','jump')}},
 {p:'field',t:'noon',who:{menachem:[3.6,.6,'happy']},set(X){X.put(P3.fence());X.put(P3.soil());X.put(at(P3.scarecrow(),.9,0,-.4,-.15,1.12));X.fly=0;X.b=['#2f7fe0','#e4572e','#7b4fd0'].map((c,i)=>{const x=-2.2+i*.8,z=-.45;return flyer(X,P3.bird(c),cl=>{const u=Math.max(0,cl-2-i*.12);return u<=0?[x,.28+Math.abs(Math.sin(cl*4+i))*.05,z,.9,cl<1.5]:[x-u*3.2,.4+u*1.9,z-u*.3,-Math.PI/2,false]},20)});for(let i=0;i<9;i++)grow(X,X.put(at(P3.sprout(),-2.7+i*.62,.12,i%2?-1:-.55)),4.2+i*.18,1.8,1.5)},*go(X){X.foc.x=-.3;X.foc.w=5.4;yield*X.wait(1.4);const o=X.put(P3.excl());o.position.set(-1.4,1.05,-.4);pop(X,o,.25);yield*X.wait(1);o.visible=false;yield*X.wait(1.6);X.foc.x=-.4;X.foc.w=4.8;X.foc.y=1.05;yield*X.wait(2.4);X.foc.x=.5;X.foc.w=6.4;X.foc.y=1.35;yield*X.go('menachem',2.5,.6,1.6);yield*X.do('menachem','clap')}},
 {p:'field',t:'noon',who:{saba:[-6.5,.7,'happy'],menachem:[6.5,.75,'happy']},set(X){X.put(P3.fence());X.put(P3.soil());traffic2(X);for(let i=0;i<9;i++)grow(X,X.put(at(P3.sunflower(1.5+(i%3)*.22),-3.5+i*.88,.1,i%2?-1.5:-.95)),.3+i*.14,2.6,1);butterfly(X,0,2.5,.4)},*go(X){X.foc.w=7;X.foc.y=1.5;yield*X.wait(3);yield*X.all(X.go('saba',-.75,.75,2.6),X.go('menachem',.75,.8,2.6));X.A.saba.ry=.7;X.A.menachem.ry=-.7;X.A.saba.emo='surprised';X.focus([X.A.saba,X.A.menachem],5);X.foc.y=1.7;X.foc.lock=1;yield*X.wait(1);X.A.saba.emo='happy';hearts(X,0,1.9,.9);yield*X.do('menachem','hug','saba');yield*X.do('menachem','jump')}}
],
/* 5. הסוכה והרוח */
[
 {p:'yard',t:'noon',who:{aba:[-1.75,.75,'happy'],moshe:[2.6,.7,'happy']},set(X){X.put(P3.fence(-4.2));X.put(house(-6.3,-4.6,'#ffd98a','#d8583c',1.3));const s=X.s=sukkah(X);[s.back,s.left,s.right,s.roof,...s.orn].forEach(o=>o.visible=false);sway(X,s,{on:0});X.hold('aba','hammer')},*go(X){X.A.aba.ry=-2;X.A.aba.pose='hammer';for(const k of['back','left','right','roof']){yield*X.wait(.75);const o=X.s[k];o.visible=true;let t=0;const y=o.position.y;X.fx(dt=>{if(t<1){t=Math.min(1,t+dt*2.4);o.position.y=y+(k==='roof'?1.4:-1.2)*(1-t)*(1-t)}})}X.A.aba.pose='stand';X.A.aba.ry=.5;yield*X.go('moshe',.75,.55,1.8);X.A.moshe.ry=2.9;X.A.moshe.pose='reach';X.foc.x=.2;X.foc.w=5.8;X.foc.y=1.5;for(const o of X.s.orn){o.visible=true;pop(X,o,.4);yield*X.wait(.42)}X.A.moshe.pose='stand';X.A.moshe.ry=-.3;X.foc.x=-.1;X.foc.w=6.2;X.foc.y=1.45;X.foc.lock=1;yield*X.all(X.do('moshe','jump'),X.do('aba','clap'))}},
 {p:'yard',t:'night',cam:[0,1.6,7],who:{},set(X){X.put(P3.fence(-4.2));X.put(house(-6.3,-4.6,'#ffd98a','#d8583c',1.3));const s=X.s=sukkah(X);X.st={on:0};sway(X,s,X.st);X.g2={on:false};gust(X,X.g2)},*go(X){yield*X.wait(1.2);X.g2.on=true;yield*X.wait(.7);X.st.on=.35;X.fx((dt,c)=>{X.s.roof.rotation.z=Math.sin(c*11)*.008;X.s.roof.position.x=Math.sin(c*13)*.03});yield*X.wait(.9);X.st.on=.7;X.foc.w=5.6;X.foc.y=1.45;yield*X.wait(.7);for(const[i,o]of X.s.orn.entries()){if(i===2)continue;o.fall=1;let v=0;const y0=o.position.y;o.vx=.9+i*.12;X.fx(dt=>{if(o.position.y>.16){v+=dt*6;o.position.y=Math.max(.16,o.position.y-v*dt);o.position.x+=o.vx*dt;o.position.z+=dt*.9;o.rotation.z-=dt*4}else o.rotation.set(1.4,0,o.rotation.z)});yield*X.wait(.4)}X.foc.w=6.6;X.foc.y=1.2;yield*X.wait(1.7)}},
 {p:'yard',t:'morning',who:{moshe:[2.9,1,'surprised'],aba:[-7,.75,'calm']},set(X){fallen(X)},*go(X){X.A.moshe.ry=-.8;mark(X,'moshe','!');X.focus([X.A.moshe,{x:0}],5.6);yield*X.wait(1.6);X.A.moshe.emo='sad';yield*X.wait(1.1);X.hold('aba','hammer');X.A.aba.emo='happy';yield*X.go('aba',-1.4,1,2.5);X.A.aba.ry=.8;X.A.moshe.emo='happy';X.focus([X.A.aba,X.A.moshe],6.2);yield*X.wait(.6);yield*X.go('moshe',1.8,1.25,1.8);X.A.moshe.pose='crouch';yield*X.wait(.6);X.rp.visible=false;X.hold('moshe','rope');yield*X.wait(.4);X.A.moshe.pose='stand';X.A.moshe.ry=-.5;yield*X.do('moshe','wave')}},
 {p:'yard',t:'noon',who:{aba:[-1.7,.75,'calm'],moshe:[1.5,.7,'calm']},set(X){fallen(X,1);X.hold('aba','hammer');X.hold('moshe','rope')},*go(X){X.A.aba.ry=-2;X.A.aba.pose='hammer';X.focus([X.A.aba],4.6);yield*X.wait(1.8);X.A.moshe.ry=2.9;X.A.moshe.pose='reach';X.foc.x=.2;X.foc.w=5.6;X.foc.y=1.45;for(const[i,o]of X.s.orn.entries()){if(!o.fall)continue;const a=o.position.clone(),b=new T3.Vector3(-1.6+i*.8,1.99,.75);let t=0;X.A.moshe.x=Math.max(-.8,Math.min(1.9,b.x+.3));X.fx(dt=>{if(t<1){t=Math.min(1,t+dt*1.7);o.position.lerpVectors(a,b,t);o.position.y+=Math.sin(t*Math.PI)*.35;o.rotation.set(0,0,0);if(t===1)o.fall=0}});yield*X.wait(.75)}X.A.aba.pose=X.A.moshe.pose='stand';X.A.aba.ry=.5;X.A.moshe.ry=-.3;X.A.aba.emo=X.A.moshe.emo='happy';X.foc.x=-.1;X.foc.w=6.2;X.foc.lock=1;yield*X.all(X.do('aba','clap'),X.do('moshe','jump'))}},
 {p:'yard',t:'evening',cam:[0,1.3,6.4],who:{aba:[-1.05,-1.95,'happy'],saba:[-.35,-2.05,'happy'],moshe:[.4,-1.95,'happy'],natan:[1.1,-1.95,'happy']},set(X){X.put(P3.fence(-4.2));X.put(house(-6.3,-4.6,'#ffd98a','#d8583c',1.3));const s=X.s=sukkah(X);sway(X,s,{on:0});s.orn.forEach((o,i)=>{o.position.z=-.98;o.position.x*=1.15;o.position.y+=.12});const f=X.put(at(P3.feast(),0,0,-1.15));X.fx((dt,c)=>f.fl.forEach((q,i)=>q.scale.set(1,1.7+Math.sin(c*13+i*2)*.25,1)));for(const l of[-1.2,1.2]){const p=new T3.PointLight('#ffcf7a',2.6,5,1.6);p.position.set(l,1.7,.2);X.put(p)}for(const k in X.A){const a=X.A[k];a.x*=1.12;a.y=.55-.42*a.m.s+.1;a.pose='sing'}},*go(X){yield*X.wait(1.2);X.foc.w=5;X.foc.y=1.35;yield*X.say('saba','חג שמח!');X.A.saba.pose='sing';hearts(X,0,1.9,.4,8);yield*X.wait(3.2);X.foc.w=6.4;X.foc.y=1.4;yield*X.wait(1.2)}}
]];
function traffic2(X){const v=X.put(build2('tractor').root);let x=-13;X.fx((dt,c)=>{x+=dt*1.5;if(x>13)x=-13;v.position.set(x,Math.abs(Math.sin(c*13))*.02,-6)})}
function fallen(X,rp){X.put(P3.fence(-4.2));X.put(house(-6.3,-4.6,'#ffd98a','#d8583c',1.3));const s=X.s=sukkah(X);sway(X,s,{on:0});s.orn.forEach((o,i)=>{if(i===2)return;o.fall=1;o.position.set(-1.1+i*.75,.15,2.1+(i%2)*.3);o.rotation.set(1.4,0,i)});if(!rp)X.rp=X.put(at(ITEM3.rope(),2.1,.1,1.75))}

/* החיבור לתוכנה: במה אחת, סצנה אחת בכל פעם */
let el=null,ready=false,raf=0,last=0,state=null,held=false;
function bub(bs){const w=state&&state.bub;if(!w)return;if(!bs.length){if(w.firstChild)w.textContent='';return}
  const b=bs[0];let d=w.firstChild;if(!d||d.dataset.t!==b.t){w.textContent='';d=document.createElement('div');d.className='f3-b'+(b.th?' th':'');d.dataset.t=b.t;const s=document.createElement('span');s.textContent=b.t;d.append(s,document.createElement('i'));w.append(d)}
  const W=w.clientWidth,H=w.clientHeight,bw=d.offsetWidth,bh=d.offsetHeight,px=b.x*W,x=Math.max(6,Math.min(W-bw-6,px-bw/2)),y=Math.max(6,Math.min(H-bh-14,b.y*H-bh-16));d.style.left=x+'px';d.style.top=y+'px';d.lastChild.style.left=Math.max(18,Math.min(bw-18,px-x))+'px'}
const cbs={bubble:bub,caption(){},card(){},part(){},fade(){},capOn:()=>!!(state&&state.cap),keep:/film3keep/.test(location.hash)};
function start(){if(!ready){el=document.createElement('canvas');el.setAttribute('aria-hidden','true');Dir.init(el,cbs);el.addEventListener('webglcontextlost',e=>{e.preventDefault();ready=false;const s=state;stop();el=null;s&&s.lost&&s.lost()});ready=true}}
function fit(){if(!el||!el.parentNode)return;const w=el.parentNode.clientWidth,h=el.parentNode.clientHeight;if(w&&h&&(w!==state.w||h!==state.h)){state.w=w;state.h=h;Dir.size(w,h)}}
function loop(t){raf=0;if(!state)return;if(!document.contains(el)){stop();return}raf=requestAnimationFrame(loop);const dt=Math.min(.05,(t-last)/1000||0);last=t;if(held)return;fit();if(state.pause){if(!state.draw)return;state.draw=false}Dir.pause(!!state.pause);Dir.tick(dt);Dir.render();if(!Dir.playing&&!state.done){state.done=true;state.end&&state.end()}}
/* o: film, scene, cap (יש כתובית), pause, end, lost. אותה סצנה בתיבה חדשה ממשיכה מאיפה שהייתה */
function mount(box,o){start();Studio.close();Dir.use(cbs);const same=state&&state.film===o.film&&state.scene===o.scene&&!o.restart;const old=state;state={...o,done:same?old.done:false,draw:true};box.textContent='';box.append(el);state.bub=document.createElement('div');state.bub.className='f3-bub';box.append(state.bub);
  if(!same){fit();Dir.scene(FILM3[o.film][o.scene])}else fit();last=performance.now();if(!raf)raf=requestAnimationFrame(loop)}
function stop(){state=null;if(raf)cancelAnimationFrame(raf);raf=0;if(ready)Dir.stop();if(el&&el.parentNode)el.remove()}

/* סיפורים מתוך התוכנה. משפטי המספר לקוחים מהסיפור המקורי */
const STORIES=[
 {id:'n106',t:'הכבאי והחתול',cast:[['cat'],['fire'],['fireman'],['yossi'],['dani']],parts:[
  {p:'street',t:'morning',e:'worried',l:[L('cat','on','tree','scared'),N('בבוקר נשמעה צפירה ברחוב.'),L('fire','enter'),N('מכונית כבאים אדומה נסעה מהר אל עץ גבוה.'),L('fire','go','tree'),L('fire','honk','','','say','')]},
  {p:'street',t:'morning',e:'worried',l:[N('על העץ ישב חתול קטן ולא הצליח לרדת.'),L('cat','on','tree','scared','say','מיאו! מיאו!'),L('yossi','point','cat','worried','say','החתול תקוע על העץ!'),L('fireman','enter','','calm','say','אל דאגה, אני מגיע!'),N('כבאי אחד טיפס בסולם והוריד את החתול בזהירות.'),L('fireman','climb','tree','calm'),L('fireman','pick','cat','happy'),L('fireman','down','','happy')]},
  {p:'street',t:'noon',e:'happy',l:[L('fire','stop'),L('cat','jump','','happy'),N('כל הילדים מחאו כפיים, כי החתול ניצל.'),L('yossi','clap','','happy','say','כל הכבוד לכבאי!'),L('dani','clap','','happy'),L('fireman','wave','','happy'),L('yossi','stand','','happy','think','גם אני רוצה לעזור לאחרים.')]}]},
 {id:'key',t:'המפתח האבוד',cast:[['yossi'],['aba'],['bus']],parts:[
  {p:'street',t:'noon',e:'calm',l:[N('יוסי חזר מבית הספר.'),L('bus','enter'),L('yossi','go','house','calm'),N('הוא חיפש את המפתח בתיק.'),L('yossi','search','key','worried','say','איפה המפתח שלי?')]},
  {p:'street',t:'noon',e:'worried',l:[N('המפתח לא היה שם.'),L('yossi','stand','','sad','say','אוי, הוא לא כאן.'),N('יוסי נזכר שהניח אותו על הספסל בגינה.'),L('yossi','stand','','surprised','think','הספסל בגינה!'),L('yossi','exit','','happy')]},
  {p:'garden',t:'evening',e:'happy',l:[N('הוא רץ לגינה ומצא את המפתח.'),L('yossi','run','bench','calm'),L('yossi','pick','key','happy','say','מצאתי!'),L('aba','enter','','happy','say','כל הכבוד, יוסי!'),L('yossi','jump','','happy')]}]},
 {id:'n204',t:'התלמיד החדש',cast:[['natan','נתן'],['yossi','יעקב'],['dani']],parts:[
  {p:'school',t:'morning',e:'shy',l:[N('בתחילת השנה הגיע לכיתה תלמיד חדש בשם נתן.'),L('natan','enter','','shy'),N('נתן ישב לבד בהפסקה, כי עוד לא הכיר אף אחד.'),L('natan','sit','chair','sad','think','אני לא מכיר כאן אף אחד.')]},
  {p:'school',t:'noon',e:'calm',l:[L('natan','sit','chair','sad'),N('יעקב שם לב שנתן עצוב.'),L('yossi','look','natan','worried'),N('הוא ניגש אליו והזמין אותו לשחק איתם בכדור.'),L('yossi','go','natan','happy','say','נתן, בוא לשחק איתנו!'),L('natan','stand','','surprised','say','באמת? בשמחה!')]},
  {p:'garden',t:'noon',e:'happy',l:[N('מהר מאוד נתן הכיר את כל הילדים.'),L('dani','give','natan','happy','say','הנה הכדור!','ball'),L('natan','jump','','happy'),N('בסוף היום הוא אמר ליעקב:'),L('natan','go','yossi','happy','say','תודה שקראת לי.')]}]},
 {id:'n105',t:'העיפרון השבור',cast:[['dani','אהרן'],['yossi','שמעון']],parts:[
  {p:'school',t:'morning',e:'calm',l:[N('בשיעור ציור נשבר לאהרן העיפרון האדום.'),L('dani','stand','','surprised','say','אוי, העיפרון נשבר!'),N('אהרן היה עצוב, כי רצה לצבוע תפוח.'),L('dani','stand','','sad','think','איך אצבע את התפוח?')]},
  {p:'school',t:'morning',e:'calm',l:[L('dani','stand','','sad'),N('חברו שמעון ראה זאת והושיט לו עיפרון משלו.'),L('yossi','look','dani','worried'),L('yossi','give','dani','happy','say','קח את שלי.','pencil')]},
  {p:'garden',t:'noon',e:'happy',l:[N('אהרן צבע את התפוח ואמר תודה.'),L('dani','stand','','happy','say','תודה, שמעון!'),N('בהפסקה הם שיחקו יחד בכדור.'),L('yossi','pick','ball','happy'),L('yossi','give','dani','happy','say','תפוס!','ball'),L('dani','jump','','happy')]}]},
 {id:'mar',t:'השוק',cast:[['yossi','משה'],['aba'],['seller']],parts:[
  {p:'street',t:'morning',e:'happy',l:[N('ביום שישי בבוקר הלך משה עם אבא לשוק.'),L('aba','enter','','happy'),L('yossi','enter','','happy','say','אבא, אפשר לעזור?'),L('aba','stand','','happy','say','בוודאי!')]},
  {p:'shop',t:'morning',e:'calm',l:[N('הם קנו חלות, דגים וירקות.'),L('seller','wave','','happy','say','שלום וברוכים הבאים!'),N('משה ביקש לבחור את התפוחים.'),L('yossi','go','fruit','happy'),L('yossi','pick','apple','happy','think','רק את האדומים והיפים.')]},
  {p:'home',t:'noon',e:'happy',l:[N('הם חזרו הביתה כדי להתכונן לשבת.'),L('yossi','give','aba','happy','say','הנה, אבא!','basket'),L('aba','hug','yossi','happy','say','תודה על העזרה.')]}]},
 {id:'n206',t:'משלוח מנות לשכן',cast:[['yossi','שמואל'],['natan','אחיו'],['saba','השכן']],parts:[
  {p:'home',t:'morning',e:'happy',l:[N('בפורים הכינו שמואל ואחיו משלוחי מנות.'),L('yossi','go','table','happy'),L('natan','clap','','happy'),N('הם שמו בכל סל עוגיות, פרי ובקבוק מיץ.'),L('yossi','pick','basket','happy','say','הסל מוכן!')]},
  {p:'street',t:'noon',e:'calm',l:[N('הם הביאו סל גם לשכן הזקן, כי הוא גר לבד.'),L('saba','go','house','sad'),L('yossi','run','saba','happy'),L('yossi','give','saba','happy','say','פורים שמח!','basket')]},
  {p:'street',t:'noon',e:'happy',l:[N('השכן התרגש ואמר שהם שימחו אותו מאוד.'),L('saba','stand','','happy','say','שימחתם אותי מאוד!'),L('natan','jump','','happy'),N('שמואל הרגיש שהשמחה של השכן היא החלק הכי יפה בחג.'),L('yossi','stand','','happy','think','זה החלק הכי יפה בחג.')]}]},
 {id:'fm0',t:'החתול על העץ',cast:[['yossi'],['aba'],['cat']],parts:[
  {p:'garden',t:'noon',e:'happy',l:[N('יוסי טייל בגינה ליד הבית.'),L('yossi','enter','','happy'),L('yossi','go','flowers','happy'),N('פתאום הוא שמע חתול קטן מיילל על העץ.'),L('cat','on','tree','scared','say','מיאו! מיאו!'),L('yossi','point','cat','surprised','say','יש חתול על העץ!')]},
  {p:'garden',t:'noon',e:'worried',l:[L('cat','on','tree','scared'),N('יוסי רץ הביתה וקרא לאבא.'),L('yossi','run','gate','worried','say','אבא! אבא!'),L('aba','enter','','calm','say','אני כבר מביא סולם.'),N('אבא הביא סולם והוריד את החתול בזהירות.'),L('aba','climb','tree','calm'),L('aba','pick','cat','happy'),L('aba','down','','happy')]},
  {p:'garden',t:'noon',e:'happy',l:[L('yossi','go','cat','happy'),N('יוסי ליטף את החתול, וכולם שמחו.'),L('yossi','pet','cat','happy','say','אתה בטוח עכשיו.'),L('aba','clap','','happy'),L('cat','jump','','happy')]}]},
 {id:'fm1',t:'המטרייה של דני',cast:[['dani'],['moshe'],['bus']],parts:[
  {p:'street',t:'cloudy',e:'calm',l:[N('בבוקר יצא דני מהבית לבית הספר.'),L('dani','enter','','happy'),L('bus','enter'),N('פתאום השמיים התכסו, והתחיל לרדת גשם.'),L('dani','stand','','surprised','say','אוי, מתחיל גשם!')]},
  {p:'street',t:'rain',e:'sad',l:[L('moshe','shiver','','sad'),N('בתחנה עמד משה, חבר מהכיתה, בלי מטרייה.'),L('dani','pick','umbrella','calm'),L('dani','go','moshe','happy','say','שלום משה!'),N('דני פתח את המטרייה והזמין את משה להצטרף.'),L('dani','stand','','happy','say','בוא, יש מקום לשנינו!'),L('moshe','stand','','happy','say','תודה, דני!')]},
  {p:'schoolst',t:'noon',e:'happy',l:[N('הם הגיעו יחד לבית הספר, יבשים ושמחים.'),L('dani','enter','','happy'),L('moshe','enter','','happy'),L('moshe','shake','dani','happy'),L('dani','wave','','happy')]}]},
 {id:'fm2',t:'הכלב האבוד',cast:[['yaakov'],['dog'],['man'],['car']],parts:[
  {p:'street',t:'noon',e:'calm',l:[N('אחרי הלימודים הלך יעקב הביתה ברחוב.'),L('dog','sit','floor','sad'),L('car','enter'),L('yaakov','enter','','happy'),N('ליד הספסל ישב כלב קטן ועצוב, ולא היה לידו אף אחד.'),L('yaakov','go','dog','worried','say','הלכת לאיבוד?')]},
  {p:'street',t:'noon',e:'worried',l:[L('dog','sit','floor','sad'),L('yaakov','pet','dog','worried'),N('על הקולר היה כתוב מספר טלפון, ויעקב התקשר.'),L('yaakov','phone','','calm','say','מצאתי את הכלב שלך!')]},
  {p:'street',t:'evening',e:'happy',l:[N('בעל הכלב הגיע בריצה וחיבק את הכלב שלו.'),L('man','run','dog','worried'),L('man','pet','dog','happy','say','סוף סוף מצאתי אותך!'),N('הוא הודה ליעקב, והכלב כשכש בזנב.'),L('man','shake','yaakov','happy','say','תודה רבה!'),L('dog','jump','','happy'),L('yaakov','wave','','happy','say','להתראות!')]}]},
 {id:'fm3',t:'הזרעים של סבא',cast:[['saba'],['menachem'],['tractor']],parts:[
  {p:'field',t:'morning',e:'happy',l:[N('סבא ומנחם שתלו זרעים בגינה.'),L('saba','sow','','happy','say','שמים זרע אחד בכל גומה.'),L('menachem','water','','happy')]},
  {p:'field',t:'noon',e:'worried',l:[N('יום אחד באו ציפורים ורצו לאכול את הזרעים.'),L('menachem','point','bed','worried','say','סבא, הציפורים אוכלות את הזרעים!'),N('סבא ומנחם בנו יחד דחליל עם כובע.'),L('saba','go','scare','calm'),L('saba','build','','calm'),L('menachem','clap','','happy')]},
  {p:'field',t:'noon',e:'happy',l:[N('הציפורים נבהלו ועפו, והנבטים התחילו לגדול.'),L('menachem','look','bed','surprised','say','תראה, הכול צומח!'),N('בסוף הקיץ צמחו בגינה חמניות גבוהות.'),L('saba','hug','menachem','happy','say','עבדנו יחד, והצלחנו.')]}]},
 {id:'fm4',t:'הסוכה והרוח',cast:[['aba'],['moshe'],['saba']],parts:[
  {p:'yard',t:'noon',e:'happy',l:[N('לפני החג בנו אבא ומשה סוכה בחצר וקישטו אותה.'),L('aba','build','','happy'),L('moshe','pick','chain','happy','say','איזה יופי של קישוטים!')]},
  {p:'yard',t:'morning',e:'sad',l:[N('בלילה נשבה רוח חזקה, והקישוטים נפלו.'),L('moshe','look','table','sad','say','אוי, הכול נפל.'),N('בבוקר הביאו אבא ומשה חבל ופטיש.'),L('aba','pick','hammer','calm'),L('moshe','pick','rope','calm'),N('הם תיקנו את הסוכה וקשרו את הקישוטים חזק.'),L('aba','build','','happy','say','עכשיו זה יחזיק.')]},
  {p:'yard',t:'evening',e:'happy',l:[N('בערב ישבה כל המשפחה בסוכה ושמחה בחג.'),L('saba','enter','','happy','say','חג שמח!'),L('aba','sing','','happy'),L('moshe','dance','','happy')]}]},
 {id:'n101',t:'המדף החדש',cast:[['aba'],['yossi']],parts:[
  {p:'home',t:'noon',e:'happy',l:[N('אבא ויוסי בנו יחד מדף לספרים.'),L('aba','enter','','happy','say','היום בונים מדף!'),L('yossi','jump','','happy'),N('אבא מדד את הקיר בעזרת סרגל ארוך.'),L('aba','go','books','calm')]},
  {p:'home',t:'noon',e:'calm',l:[N('יוסי החזיק את הקרש, כדי שלא יזוז.'),L('yossi','go','books','calm','say','אני מחזיק חזק.'),N('אחר כך אבא חיזק את המדף בברגים.'),L('aba','build','','calm')]},
  {p:'home',t:'evening',e:'happy',l:[N('יוסי סידר על המדף את הספרים שלו ושמח.'),L('yossi','pick','book','happy'),L('yossi','go','books','happy'),L('yossi','clap','','happy','say','עכשיו יש לספרים מקום.'),L('aba','hug','yossi','happy')]}]}
];

/* ספריית הקולות: קול מהשרת או הקלטה של התלמיד, עם שינוי גובה. כשאין, קול של המכשיר */
const VOX={kid:['קול ילדותי','Puck',5,1,1.5],tiny:['קול של ילד קטן','Puck',8,1,1.85],teen:['קול של נער','Puck',2.5,1,1.2],happy:['קול צעיר ונעים','Puck',0,1.04,1.05],man:['קול מבוגר','Charon',0,1,.85],deep:['קול עבה','Charon',-3.5,.96,.5],old:['קול של סבא','Charon',-1.5,.86,.7],funny:['קול מצחיק','Puck',11,1.08,2]};
const voxOf=id=>{const d=CHARS[id];return!d?'man':d.k==='a'?'funny':d.k==='v'?'deep':['saba','zaken','rav','ohasid','tokea','shamash','watchman','cobbler'].includes(id)?'old':d.s<.9?'tiny':d.s<1.05?'kid':d.s<1.22?'teen':'man'};
const RFX={0:'הקול שלי, בלי שינוי',5:'ילדותי יותר',9:'מצחיק וגבוה','-4':'עבה יותר'};
const AU=(()=>{let ctx=null,out=null,cur=new Set(),host=null,limited=false;const buf=new Map(),wait=new Map();
  const C=()=>{if(!ctx){const A=window.AudioContext||window.webkitAudioContext;if(!A)return null;ctx=new A();out=ctx.createGain();out.connect(ctx.destination)}return ctx};
  /* מתיחה בזמן בלי לשנות את הגובה, ואז ניגון מהיר או איטי: כך הגובה משתנה והאורך נשמר */
  function stretch(b,f){if(Math.abs(f-1)<.01)return b;const sr=b.sampleRate,x=b.getChannelData(0),W=Math.round(sr*.042),H=W>>1,S=Math.round(sr*.011),n=Math.floor(x.length*f),y=new Float32Array(n+W),w=new Float32Array(W);for(let i=0;i<W;i++)w[i]=.5-.5*Math.cos(2*Math.PI*i/W);
    let prev=0;for(let o=0;o+W<n+W;o+=H){let p=Math.round(o/f);if(o){const want=prev+H;let best=-1e9,bi=p;for(let k=-S;k<=S;k+=6){const q=p+k;if(q<0||q+W>=x.length||want+W>=x.length)continue;let c=0;for(let i=0;i<H;i+=5)c+=x[q+i]*x[want+i];if(c>best){best=c;bi=q}}p=bi}if(p<0||p+W>=x.length)break;for(let i=0;i<W;i++)y[o+i]+=x[p+i]*w[i];prev=p}
    const r=ctx.createBuffer(1,y.length,sr);r.copyToChannel(y,0);return r}
  const dec=ab=>new Promise((ok,no)=>{const p=C().decodeAudioData(ab,ok,no);p&&p.catch&&p.catch(no)});
  const keyOf=(x,vox,l)=>l&&l.r?'r|'+l.r+'|'+(l.rf||0):x.trim()+'|'+vox;
  function prep(x,vox,l,make){const k=keyOf(x,vox,l);if(buf.has(k))return Promise.resolve(buf.get(k));if(wait.has(k))return wait.get(k);if(!C()||!host)return Promise.resolve(null);
    const V=VOX[vox]||VOX.man,semi=l&&l.r?+(l.rf||0):V[2],tempo=l&&l.r?1:V[3],f=Math.pow(2,semi/12);
    const src=l&&l.r?host.recGet(l.r).then(b=>b.arrayBuffer()):host.voice?host.voice(x.trim(),V[1],!!make&&!limited).catch(e=>{if(String(e)==='rate_limited')limited=true;return null}):Promise.resolve(null);
    const p=src.then(ab=>ab?dec(ab):null).then(b=>{wait.delete(k);if(!b)return null;const r={b:stretch(b,f/tempo),f};buf.set(k,r);return r}).catch(()=>{wait.delete(k);return null});wait.set(k,p);return p}
  function play(r){const c=C();if(c.state==='suspended')c.resume();const s=c.createBufferSource(),h={done:false,dur:r.b.duration/r.f};s.buffer=r.b;s.playbackRate.value=r.f;s.connect(out);s.onended=()=>{h.done=true;cur.delete(s)};s.start();cur.add(s);return h}
  const syn=window.speechSynthesis;let VO=null;const findV=()=>{VO=syn?.getVoices?.().find(v=>/^(he|iw)/i.test(v.lang))||null};if(syn){findV();syn.addEventListener?.('voiceschanged',findV)}
  function device(x,vox){if(!VO)return null;const V=VOX[vox]||VOX.man,u=new SpeechSynthesisUtterance(x),h={done:false,u};u.voice=VO;u.lang=VO.lang;u.rate=.92*V[3];u.pitch=V[4];u.raw=true;u.onend=u.onerror=()=>{h.done=true};syn.speak(u);return h}
  return{set host(h){host=h},prep,play,device,get(x,vox,l){return buf.get(keyOf(x,vox,l))},drop(id){for(const k of buf.keys())if(k.startsWith('r|'+id+'|'))buf.delete(k)},
    stop(){cur.forEach(s=>{try{s.onended=null;s.stop()}catch(e){}});cur.clear();try{syn?.cancel()}catch(e){}if(ctx&&ctx.state==='suspended')ctx.resume()},
    pause(p){if(ctx)p?ctx.suspend():ctx.resume();try{p?syn?.pause():syn?.resume()}catch(e){}},wake(){const c=C();if(c&&c.state==='suspended')c.resume()},
    tap(){const c=C();if(!c||!c.createMediaStreamDestination)return null;const d=c.createMediaStreamDestination();out.connect(d);return{stream:d.stream,off(){try{out.disconnect(d)}catch(e){}}}},
    get hasDevice(){return!!VO},get limited(){return limited},honk(){const c=C();if(!c)return;[330,415].forEach(q=>{const o=c.createOscillator(),g=c.createGain();o.type='triangle';o.frequency.value=q;g.gain.setValueAtTime(.07,c.currentTime);g.gain.exponentialRampToValueAtTime(.001,c.currentTime+.6);o.connect(g).connect(out);o.start();o.stop(c.currentTime+.6)})}}})();

/* מסיפור כתוב לתסריט: מזהה מי, איפה, מתי, מה עשו ומה הרגישו, רק מתוך המאגר */
const canV=p=>PLACES[p].out&&!['yard','field','play'].includes(p);
const bareW=w=>w.replace(/[\u0591-\u05C7]/g,'').replace(/[^\u05D0-\u05EA]/g,'');
const preW=w=>{const o=[w];let s=w;while(s.length>2&&'והבלמכש'.includes(s[0])){s=s.slice(1);o.push(s)}return o};
const hitW=(w,name)=>{const n=name.split(' ').map(bareW),k=n[0].replace(/^ה/,'');return preW(w).some(q=>q===n[0]||(k.length>2&&q===k))};
const BOYN='דוד יונתן אברהם שמואל אהרן שמעון יצחק ברל מוטי שלמה אריה אלי רפי רפאל גדי אורי יהודה לוי בני אבי מאיר צבי ישראל נחום עמוס ברוך עקיבא הלל יואל זלמן אשר יוסף אליהו ראובן בנימין שלום גבריאל אפרים יאיר איתן'.split(' ');
const GROWN={הדוור:'postman',הנהג:'driver',הנגר:'carpenter',השומר:'police',השכן:'dod',דודו:'dod',אביו:'aba',סבו:'saba',המוכר:'seller',האופה:'baker',הנחתום:'baker',הסנדלר:'carpenter',השען:'zaken',הזקן:'zaken',ילד:'shmuli',אחיו:'chaim',חבר:'chaim',חברו:'chaim',גור:'dog',הגור:'dog',עיזים:'goat',העיזים:'goat',פרות:'cow',כבשים:'sheep',חתולה:'cat',הקטר:'train'};
const PL={הלכו:'הלך',הולכים:'הולך',רצו:'',רצים:'רץ',ישבו:'ישב',יושבים:'יושב',נכנסו:'נכנס',הגיעו:'הגיע',באו:'בא',חזרו:'חזר',יצאו:'יצא',קפצו:'קפץ',רקדו:'רקד',שרו:'שר',אכלו:'אכל',שתו:'שתה',בנו:'בנה',תיקנו:'תיקן',ראו:'ראה',הסתכלו:'הסתכל',צחקו:'צחק',בכו:'בכה',מצאו:'מצא',חיפשו:'חיפש',נתנו:'נתן',הביאו:'הביא',לקחו:'לקח',מחאו:'מחא',טיפסו:'טיפס',שתלו:'שתל',ישנו:'ישן',עמדו:'עמד',נופפו:'נופף',חיבקו:'חיבק',כתבו:'כתב',קראו:'קרא',התפללו:'התפלל',נסעו:'נסע',שיחקו:'שיחק',משחקים:'משחק',ירדו:'ירד',שמחים:'שמח',שמחו:'שמח',שיחק:'קפץ',משחק:'קפץ',תפס:'הרים',החזיק:'הרים',דפק:'דופק',בחר:'לקח',הגיש:'נתן',הושיט:'נתן',ניגש:'הלך',צעד:'הלך',מיהר:'רץ',נבהל:'מפחד',פחד:'מפחד',נבהלו:'מפחד',דאג:'מודאג',דואג:'מודאג',הופתע:'מופתע',כעס:'כועס',התבייש:'מתבייש',התאכזב:'עצוב',נעצב:'עצוב',התעייף:'עייף',נרגע:'רגוע',חייך:'צחק',בנתה:'בנה'};
const sents=t=>{const o=[];let c='',q=false;for(const ch of t.replace(/\r/g,'')){if('"״”“'.includes(ch))q=!q;if(ch==='\n'){if(c.trim())o.push(c.trim());c='';q=false;continue}c+=ch;if(!q&&'.!?'.includes(ch)){if(c.trim())o.push(c.trim());c=''}else if(!q&&'"״”'.includes(ch)&&/[.!?]["״”]$/.test(c)){o.push(c.trim());c=''}}if(c.trim())o.push(c.trim());return o.filter(x=>/[א-ת]/.test(x)&&!/^["״”.!?]+$/.test(x))};
function Script(film){
  const MAX=8,has=id=>film.cast.some(c=>c.id===id),add=(id,n)=>{if(has(id))return id;if(film.cast.length>=MAX)return null;film.cast.push({id,n:n||CHARS[id].n,v:voxOf(id)});return id};
  const kids=['yossi','dani','moshe','yaakov','menachem','natan','chaim','shmuli'];let last=null;
  /* מילה -> דמות. שם פרטי שאינו במאגר מקבל ילד פנוי מהמאגר */
  const who=(w,next)=>{const c=film.cast.find(c=>preW(w).some(q=>q===bareW(c.n))||hitW(w,c.n));if(c)return c.id;
    for(const q of preW(w).slice(0,3)){if(GROWN[q])return add(GROWN[q],q.startsWith('ה')||['אביו','סבו','דודו','אחיו','חברו'].includes(q)?undefined:undefined)}
    const k=Object.entries(CHARS).find(([id,d])=>preW(w).slice(0,3).includes(bareW(d.n))||(d.n[0]==='ה'&&d.n.length>3&&preW(w).slice(0,3).includes(bareW(d.n).slice(1))));if(k){if(k[0]==='natan'&&last&&!/^(הלך|ישב|רץ|אמר|היה|קם|בא|ראה)/.test(next||''))return null;return add(k[0])}
    const b=BOYN.find(n=>w===n||w==='ו'+n||w==='ל'+n||w==='של'+n);if(b){const free=kids.find(i=>!has(i));return free?add(free,b):null}return null};
  const verbOf=(w,c)=>{const kd=CHARS[c]?.k||'p',f=[w];if(/^[וש]/.test(w)&&w.length>2)f.push(w.slice(1));if(/^(וש|כש)/.test(w)&&w.length>3)f.push(w.slice(2));for(let q of f){q=PL[q]??q;for(const[a,d]of Object.entries(ACTS))if(d.k.includes(kd)&&d.w.split(' ').includes(q)&&q!=='שם')return a}return null};
  const emoOf=w=>{for(const q0 of preW(w)){const q=PL[q0]??q0;const e=Object.entries(EMO).find(([,n])=>n===q);if(e)return e[0]}return''};
  function line(s,pt){const out=[];let txt=s,x='',m='say',sp=null;
    const A=txt.match(/^(.*?)\s*[,:]?\s*["״“„]([^"״”]+)["״”]\s*,?\s*(.*)$/),B=!A&&txt.match(/^(.*?\s?(?:אומר|אמר|אמרו|צעק|שאל|קרא|ענה|לחש|חשב|חושב|צועק|שואל|עונה)[^:]{0,24}):\s*(.+)$/);
    if(A){x=A[2];txt=A[1]+' '+A[3]}else if(B){x=B[2];txt=B[1]}if(x){m=/חשב|חושב|אמר לעצמו|היה אומר לעצמו/.test(txt)?'think':'say';x=x.trim().replace(/,$/,'')}
    const ws=txt.split(/\s+/).map(bareW).filter(Boolean);let subj=null,acts=[],cur=null,emo='';const seen=[];
    ws.forEach((w,i)=>{const pv=ws[i-1]||'',id=who(w,ws[i+1]);
      if(id){seen.push(id);const obj=/^(את|אל|עם|על|ליד|אצל|של|לידו)$/.test(pv)||(w[0]==='ל'&&!bareW(CHARS[id].n).startsWith('ל')&&!film.cast.some(c=>bareW(c.n)===w));if(obj&&cur){cur.who=id;return}if(!subj||!cur){subj=id;if(cur&&!cur.c)cur.c=id;else if(cur&&cur.auto){cur.c=id;cur.auto=0}}else if(cur&&cur.i===i-1&&cur.auto){cur.c=id;cur.auto=0;subj=id}else if(!/^ו/.test(w))cur.who=cur.who||id;else subj=subj||id;return}
      const e=emoOf(w);if(e){if(cur)cur.e=e;else emo=e;return}
      const v=pv!=='לא'&&!(x&&/^(קרא|קורא)$/.test(w))?verbOf(w,subj||last||film.cast[0]?.id):null;if(v){cur={a:v,c:subj||last,auto:!subj,i};acts.push(cur);return}
      const it=Object.entries(ITEMS).find(([,n])=>hitW(w,n)),sp0=Object.entries(PLACES[pt.p].spots).find(([,q])=>hitW(w,q.n)||(q.al||[]).some(n=>hitW(w,n)));if(cur){if(it&&!cur.it)cur.it=it[0];if(sp0&&!cur.sp)cur.sp=sp0[0]}});
    subj=subj||last;
    for(const q of acts.slice(0,3)){const c=q.c||subj||film.cast[0]?.id;if(!c||!CHARS[c])continue;if(CHARS[c].k==='v'&&!canV(pt.p))continue;let a=q.a;const l=L(c,a,'',q.e||emo);const T=ACTS[a].t;
      if(T==='give'){l.t=q.who||film.cast.find(z=>z.id!==c&&CHARS[z.id].k!=='v')?.id||'';l.i=q.it||'gift';if(!l.t)l.a=a='pick',l.t=l.i}
      else if(T==='item')l.t=q.it||'key';else if(T==='pick'){l.t=q.it||(q.who&&CHARS[q.who].k==='a'?q.who:'');if(!l.t){l.a='stand'}}
      else if(T==='who'){l.t=q.who||'';if(!l.t)l.a='stand'}else if(T==='climb')l.t='tree';else if(T==='sit')l.t=q.sp&&PLACES[pt.p].spots[q.sp].s?q.sp:Object.entries(PLACES[pt.p].spots).find(([,z])=>z.s)?.[0]||'floor';
      else if(T){l.t=q.sp||q.who||'';if(!l.t){if(a==='go')l.a='enter';else if(a==='run'||a==='look'||a==='point'||a==='hide')l.t=Object.keys(PLACES[pt.p].spots)[0];else l.a='stand'}}
      if(l.t===c){l.a='stand';l.t=''}if(l.a==='climb'&&!PLACES[pt.p].spots.tree)l.a='jump',l.t='';out.push(l)}
    if(x){const c=subj||film.cast.find(z=>CHARS[z.id].k==='p')?.id;const t=out.length&&out[out.length-1].c===c?out[out.length-1]:null;if(c){if(t)t.x=x,t.m=m;else out.push(L(c,CHARS[c].k==='v'?'stop':'stand','',emo,m,x))}}
    else if(!out.length&&subj&&seen.length)out.push(L(subj,CHARS[subj].k==='v'?'stop':(CHARS[subj].k==='a'?'look':'stand'),CHARS[subj].k==='a'?Object.keys(PLACES[pt.p].spots)[0]:'',emo));
    else if(!out.length&&emo&&last)out.push(L(last,'stand','',emo));
    if(subj)last=subj;const hs=t=>/[א-ת]/.test(t||'');if(A){const a=A[1].trim(),z=A[3].trim().replace(/^[,.\s]+/,'');return[...(hs(a)&&a.split(/\s+/).length>2?[N(a.replace(/[,:]*$/,':'))]:[]),...out,...(hs(z)&&z.split(/\s+/).length>3?[N(z)]:[])]}if(B)return txt.split(/\s+/).length<4?out:[N(txt.trim()+':'),...out];return[N(s),...out]}
  const place=t=>{const ws=t.split(/\s+/).map(bareW);if(/בית הספר|לכיתה|בכיתה|הכיתה|בשיעור/.test(t))return/דרך לבית הספר|ליד בית הספר/.test(t)?'schoolst':'school';if(/בית הכנסת/.test(t))return'shul';if(/בית המדרש|ישיבה/.test(t))return'beit';if(/מטבח|הביתה|בבית|בחדר|במיטה|בסלון|בעליית/.test(t))return'home';if(/חנות|מכולת|שוק|מאפייה|מדף/.test(t))return'shop';if(/סוכה/.test(t))return'yard';if(/שדה|חווה|מטע|כרם|ערוגה|זרעים/.test(t))return'field';if(/יער|הר |מערה|מחנה/.test(t))return'forest';if(/ים |חוף|סירה|דייג|גלים/.test(t))return'sea';if(/תחנה|אוטובוס|רחוב|כביש|שכונה|מכונית|לעיר/.test(t))return'street';if(/משחקים|נדנדה|מגלשה|מגרש/.test(t))return'play';if(/גינה|חצר|עץ|פארק/.test(t))return'garden';return''};
  const time=t=>/גשם|סערה/.test(t)?'rain':/עננים|מעונן/.test(t)?'cloudy':/לילה|חצות/.test(t)?'night':/ערב/.test(t)&&!/ערב שבת/.test(t)?'evening':/צהריים/.test(t)?'noon':/בוקר|שחר|זריחה/.test(t)?'morning':'';
  const mood=t=>/שמח|צחק|חייך|תודה|הצליח/.test(t)?'happy':/עצוב|בכה|דמעות|נאנח|התאכזב/.test(t)?'sad':/פחד|נבהל|רעד/.test(t)?'scared':/דאג|חיפש|אבד|לא מצא|שבור|נשבר/.test(t)?'worried':/כעס/.test(t)?'angry':'';
  return{line,place,time,mood,add,
    scene(text,pt){const r=[];for(const s of sents(text))r.push(...line(s,pt));return r},
    set last(v){last=v}}}
/* סיפור שלם -> סצנות. groups: רשימות משפטים, סצנה לכל רשימה */
function fromText(title,groups){const film={v:3,t:title,cast:[],nv:'happy',cc:1,parts:[]};let p='garden',t='noon';const all=groups.flat().join(' ');const S=Script(film);p=S.place(groups[0].join(' ')+' ')||S.place(all+' ')||'garden';
  groups.forEach((g,i)=>{const tx=g.join(' ')+' ';p=S.place(tx)||p;t=S.time(tx)||(t==='rain'?'noon':t);const pt={p,t,e:S.mood(tx)||(i?'calm':'calm'),l:[],txt:g.join(' ')};pt.l=S.scene(tx,pt);film.parts.push(pt)});
  if(!film.cast.length)film.cast.push({id:'yossi',n:CHARS.yossi.n,v:'kid'});return film}
const splitStory=ss=>{const n=ss.length,k=Math.max(3,Math.min(5,Math.round(n/2)));const g=Array.from({length:Math.min(k,n)},()=>[]);ss.forEach((s,i)=>g[Math.min(g.length-1,Math.floor(i*g.length/n))].push(s));return g};
const actsIn=f=>f.parts.reduce((a,p)=>a+p.l.filter(l=>l.c!=='_n').length,0);

/* אולפן הסרטים: התלמיד כותב סיפור או בוחר מהספרייה, והדמויות משחקות אותו */
const Studio=(()=>{
let root=null,H=null,U=null,sraf=0,slast=0,T={},jobs=[],sig=0,rec=null,mic=null,saveT=0,vid=null;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt()+';'),clone=o=>JSON.parse(JSON.stringify(o)),$=s=>root&&root.querySelector(s),$$=s=>root?[...root.querySelectorAll(s)]:[];
const uid=()=>Math.random().toString(36).slice(2,10),GR=[['p','אנשים'],['a','בעלי חיים'],['v','כלי תחבורה']];
const IC={up:'<path d="M6 14l6-6 6 6"/>',down:'<path d="M6 10l6 6 6-6"/>',del:'<path d="M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13"/>',pen:'<path d="M4 20l4-1L19 8l-3-3L5 16z"/>',play:'<path d="M7 4l13 8-13 8z" fill="currentColor"/>',mic:'<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0014 0M12 18v3"/>',stop:'<rect x="6" y="6" width="12" height="12" rx="2" fill="currentColor"/>',plus:'<path d="M12 5v14M5 12h14"/>',ok:'<path d="M5 13l4 4L19 7"/>'},svg=k=>`<svg class="s3i" viewBox="0 0 24 24" aria-hidden="true">${IC[k]}</svg>`;
const opt=(o,v)=>o.map(([k,n])=>`<option value="${k}"${String(k)===String(v)?' selected':''}>${esc(n)}</option>`).join('');
const film=()=>U.film,part=()=>film().parts[U.part],pname=(i,n)=>U.film?.free?'סצנה '+(i+1):i===0?'התחלה':i===n-1?'סוף':n>3?'אמצע '+i:'אמצע';
const nm=id=>film().free?(id==='_n'?'המספר':(i=>i?nameOf(i):'')(itOf(id))):film().cast.find(c=>c.id===id)?.n||CHARS[id]?.n||'',vx=id=>id==='_n'?(film().nv||'happy'):film().free?(i=>i?film().vs[vkey(i)]||(i.k[0]==='c'?voxOf(i.k.slice(2)):'funny'):'man')(itOf(id)):(film().cast.find(c=>c.id===id)?.v||voxOf(id));
function save(){if(!film())return;film().up=Date.now();clearTimeout(saveT);saveT=setTimeout(flush,500)}
function flush(){clearTimeout(saveT);saveT=0;if(U&&film()&&H){const i=H.films.findIndex(f=>f.id===film().id);if(i<0)H.films.push(film());else H.films[i]=film();H.save(H.films)}}
/* ---------- תסריט ---------- */
const ACT=c=>Object.entries(ACTS).filter(([,a])=>a.k.includes(CHARS[c].k)),verb=(c,a)=>{const d=CHARS[c],v=(d.k==='v'&&ACTS[a].vv)||ACTS[a].v;return d.f?v[1]||fem(v[0]):v[0]},fem=v=>({קופץ:'קופצת',מסתכל:'מסתכלת',נמצא:'נמצאת',יורד:'יורדת',ישן:'ישנה',רועד:'רועדת',מתחבא:'מתחבאת'})[v]||v;
const heN=n=>n.startsWith('ה')&&n.length>3&&!['הלל','הראל','הושע'].includes(n.split(' ')[0]);
function targets(l,pt){const P=PLACES[pt.p].spots,a=ACTS[l.a],o=[],sp=q=>Object.entries(P).forEach(([k,s])=>q(s)&&o.push([k,s.n])),ch=q=>film().cast.forEach(c=>c.id!==l.c&&q(CHARS[c.id])&&(canV(pt.p)||CHARS[c.id].k!=='v')&&o.push([c.id,c.n])),it=()=>Object.entries(ITEMS).forEach(([k,n])=>o.push([k,'ה'+n]));
  switch(a.t){case'any':sp(()=>1);ch(()=>1);break;case'sit':sp(s=>s.s);o.push(['floor','הרצפה']);break;case'climb':sp(s=>s.c);break;case'top':sp(s=>s.c||s.s);break;case'who':case'give':ch(d=>d.k!=='v');break;case'item':it();break;case'pick':it();ch(d=>d.k==='a'&&d.s<1.3)}return o}
function fix(l,pt){if(l.c==='_n')return l;if(!film().cast.some(c=>c.id===l.c))l.c=film().cast[0].id;if(!ACTS[l.a]?.k.includes(CHARS[l.c].k))l.a=CHARS[l.c].k==='v'?'enter':'stand';const t=targets(l,pt);if(!ACTS[l.a].t)l.t='';else if(!t.some(x=>x[0]===l.t))l.t=t[0]?.[0]||'';if((l.a==='give'||l.a==='throw')&&!ITEMS[l.i])l.i='ball';return l}
function sentence(l,pt){if(l.c==='_n')return l.x?esc(l.x):'<em>כאן כותבים את משפט המספר</em>';const a=ACTS[l.a],d=CHARS[l.c],g=targets(l,pt).find(x=>x[0]===l.t)?.[1];let s=esc(nm(l.c))+' '+verb(l.c,l.a);
  if(l.a==='give'||l.a==='throw')s+=g?' ל'+esc(heN(g)?g.slice(1):g)+' את ה'+ITEMS[l.i]:' ...';else if(a.t&&g)s+=' '+(l.a==='search'?'את':a.p)+' '+esc(g);
  if(d.k!=='v'&&l.e)s+=`, ${d.f?'והיא':'והוא'} ${EMO[l.e]}${d.f?({שמח:'ה',עצוב:'ה'}[EMO[l.e]]||''):''}`;s+='.';if(d.k==='v'&&!canV(pt.p))s+=' <em>(כלי תחבורה מופיע רק ברחוב או במקום פתוח)</em>';if(l.x)s+=` <em>${l.m==='think'?'חושב':'אומר'}:</em> „${esc(l.x)}”`;return s}
/* ---------- "היוצר הצעיר": סרט מאפס, בגרירה, מכל הקטלוג. נכנס לתוך studio.js במקום הסימון maker ---------- */
const MAXIT=40,MAXSC=12,IDEAS=['חיפוש אוצר במדבר','מסע לחלל','יום בחווה','סערה בלב הים','תעלומה ברחוב','עוגה לשבת','ההכנות לחנוכה','הצלה ביער','יום עבודה של כבאי','הדרך לבית הכנסת'];
const PLN=[['מה קורה בהתחלה?','מי נמצא שם, ואיפה?'],['מה הבעיה?','מה השתבש, או מה חסר?'],['איך זה נפתר?','מה עשו, ואיך זה נגמר?']];
const allIt=f=>f.parts.flatMap(p=>p.it),itOf=id=>film().free&&allIt(film()).find(i=>i.id===id),selIt=()=>part().it.find(i=>i.id===U.sel),vkey=i=>i.k+'|'+(i.n||''),nameOf=i=>i.n||(i.k[0]==='t'&&i.txt?'„'+i.txt.slice(0,16)+'”':CATA[i.k].n);
const emPic=e=>{const m=EMI[e];return`<span class="s3em" aria-hidden="true" style="background-image:url(art/em_${m.g}.webp);background-size:800% ${m.rows*100}%;background-position:${(m.i%8)/7*100}% ${m.rows>1?Math.floor(m.i/8)/(m.rows-1)*100:0}%"></span>`};
const ico=k=>k[0]==='c'?pic('c',k.slice(2),176,176):k[0]==='e'?emPic(k.slice(2)):pic('i',k,176,150);
const face=id=>{if(!film().free)return pic('c',id,88,88);const i=itOf(id);return i?ico(i.k):''};
const kindOf=k=>k[0]!=='c'?'o':CHARS[k.slice(2)].k;
const ideaOf=()=>{const f=film(),n=f.parts.length,i=U.part;return(f.plan||[])[i===0?0:i===n-1&&n>1?2:1]||''};
const newSc=(p,t,wx)=>({p:p||'park',t:t||'noon',wx:wx||'clear',it:[],l:[]});
const push=()=>{U.undo.push(JSON.stringify(film().parts));if(U.undo.length>40)U.undo.shift()};
/* דף הפתיחה */
function startM(){flush();stop();U={view:'mk',tp:'',plan:['','','']};root.innerHTML=`<button class="btn sm mkback" data-home>‹ לאולפן הסרטים</button><section class="s3hero mkr"><div><h1>היוצר הצעיר</h1><p>הבמה ריקה, והסרט כולו שלך. בוחרים נושא, מעמידים דמויות ורקעים, וקובעים מה כל אחד עושה ומה הוא אומר.</p></div></section>
  <section class="card mkst"><h2>על מה יהיה הסרט?</h2><label class="mkl"><span>הנושא</span><input data-mtp maxlength="80" placeholder="למשל: חיפוש אוצר במדבר" autocomplete="off"></label><div class="mkid" role="group" aria-label="רעיונות לנושא">${IDEAS.map(x=>`<button class="chip" data-idea="${esc(x)}">${esc(x)}</button>`).join('')}</div>
  <h3>רוצים לתכנן לפני שמתחילים?</h3><p class="small">לא חובה. מה שכותבים כאן מופיע ליד הבמה ומזכיר מה צריך לקרות.</p><div class="mkpl">${PLN.map(([a,b],i)=>`<label class="mkl"><span>${a}</span><textarea data-mpl="${i}" rows="2" maxlength="200" placeholder="${b}"></textarea></label>`).join('')}</div>
  <div class="row"><button class="btn primary lg" data-mgo>${svg('ok')}מתחילים ליצור</button></div></section>`;scrollTo(0,0)}
function goM(){const S=suggest(U.tp+' '+U.plan.join(' ')),S1=suggest(U.tp),pl=U.plan.map(x=>x.trim()),bg=S1.bg[0]||S.bg[0]||'park',n=pl.some(Boolean)?3:1,tx=U.tp.trim();const wx=/שלג/.test(tx)?'snow':/סער/.test(tx)?'storm':/גשם/.test(tx)?'rain':/רוח/.test(tx)?'wind':'clear',t=/לילה/.test(tx)?'night':/ערב/.test(tx)?'evening':'noon';
  const f={v:3,free:1,id:uid(),t:tx.slice(0,40)||'הסרט שלי',topic:tx,plan:pl,nv:'happy',vs:{},cc:1,cast:[],parts:Array.from({length:n},(_,i)=>newSc(S.bg.length>1&&i===1&&S1.bg[1]?S1.bg[1]:bg,t,wx))};
  while(H.films.length>=20)H.films.shift();H.films.push(f);H.track&&H.track('maker');editM(f)}
/* העורך */
function editM(f){const sg=suggest(f.topic||'');U={view:'edit',mk:1,film:f,tab:'lib',part:0,sel:null,cat:sg.it.length?'su':'ch',q:'',undo:[],msg:'',ask:'',info:{},only:null};
  root.innerHTML=`<div class="s3top"><button class="btn sm" data-home>‹ הסרטים שלי</button><input class="s3name" data-title maxlength="40" value="${esc(f.t)}" aria-label="שם הסרט"><button class="btn primary lg" data-playall>${svg('play')}הקרנת הסרט</button></div><div class="mksc"></div>
  <div class="s3main mkr"><div class="s3left"><p class="mkidea" hidden></p><div class="s3cin"><div class="s3stage"><div class="s3cv"></div><div class="f3-bub"></div><div class="s3chip"></div><div class="mkhint" hidden>בוחרים מהמאגר, והפריט מופיע כאן. אחר כך גוררים אותו למקום.</div><div class="s3cap" hidden></div><div class="s3fade"></div><div class="s3card2" hidden></div></div><div class="s3ctl"><button class="btn" data-pause>השהיה</button><button class="btn" data-again>מהתחלה</button><button class="btn" data-exit>חזרה לעריכה</button></div></div>
  <div class="mkin"></div><div class="mktool"></div><p class="s3msg" role="status"></p><div class="s3under"><button class="btn" data-playpart></button><button class="btn" data-undo>ביטול הפעולה האחרונה</button><button class="btn" data-tog="mute"></button><button class="btn" data-tog="cc"></button><button class="btn" data-video>הורדת הסרט כווידאו</button></div><p class="small" id="copied" role="status"></p></div>
  <div class="s3ed"><div class="s3tabs" role="tablist">${[['lib','המאגר'],['say','מה אומרים'],['voice','קולות ודיבוב'],['idea','הרעיון']].map(([k,n])=>`<button role="tab" data-tab="${k}">${n}</button>`).join('')}</div><div class="s3pan card"></div></div></div>`;
  start();Dir.use(scb);const cv=$('.s3cv');cv.append(el);state=null;cv.addEventListener('pointerdown',downM);cv.addEventListener('pointermove',moveM);cv.addEventListener('pointerup',upM);cv.addEventListener('pointercancel',upM);const sg0=$('.s3stage');sg0.addEventListener('dragover',e=>{e.preventDefault()});sg0.addEventListener('drop',e=>{e.preventDefault();const k=e.dataTransfer.getData('text/plain');if(CATA[k])addM(k,uvM(e))});
  root.ondragstart=e=>{const b=e.target.closest&&e.target.closest('[data-as]');if(b)e.dataTransfer.setData('text/plain',b.dataset.as)};draw();fitS(1);preview();emAll();slast=performance.now();if(!sraf)sraf=requestAnimationFrame(sloop);save()}
function drawM(){const f=film();if(U.part>=f.parts.length)U.part=f.parts.length-1;const pt=part();if(U.sel&&!selIt())U.sel=null;const ids=new Set(pt.it.map(i=>i.id));pt.l=pt.l.filter(l=>l.c==='_n'||ids.has(l.c));
  $$('[data-tab]').forEach(b=>b.setAttribute('aria-selected',b.dataset.tab===U.tab));$('[data-playpart]').innerHTML=svg('play')+'רק הסצנה הזאת';$('[data-undo]').disabled=!U.undo.length;tog();$('.s3msg').textContent=U.msg;
  $('.mksc').innerHTML=`<div class="s3sc" role="group" aria-label="הסצנות">${f.parts.map((p,i)=>`<button data-msc="${i}" aria-pressed="${i===U.part}"><b>סצנה ${i+1}</b><span>${PLACES[p.p].n}</span></button>`).join('')}${f.parts.length<MAXSC?`<button class="s3add" data-mscadd aria-label="להוסיף סצנה">${svg('plus')}<span>סצנה</span></button>`:''}</div><div class="mkscx"><button class="btn sm" data-mscmv="-1"${U.part?'':' disabled'}>להקדים</button><button class="btn sm" data-mscmv="1"${U.part<f.parts.length-1?'':' disabled'}>לאחר</button><button class="btn sm" data-mscdup${f.parts.length<MAXSC?'':' disabled'}>לשכפל סצנה</button><button class="btn sm quiet" data-mscdel${f.parts.length>1?'':' disabled'}>${U.ask==='sc'?'בטוח? לוחצים שוב':'למחוק סצנה'}</button></div>`;
  const id=ideaOf(),ie=$('.mkidea');ie.hidden=!id;ie.innerHTML=id?`<b>התוכנית לסצנה:</b> ${esc(id)}`:'';$('.mkhint').hidden=!!pt.it.length;
  const inn=$('.mkin'),sx=inn.firstChild?.scrollLeft||0;inn.innerHTML=pt.it.length?`<div class="mkitems" role="group" aria-label="מה יש בסצנה">${pt.it.map(i=>`<button data-sel="${i.id}" aria-pressed="${i.id===U.sel}" title="${esc(nameOf(i))}">${ico(i.k)}<span>${esc(nameOf(i))}</span></button>`).join('')}</div>`:'';if(inn.firstChild)inn.firstChild.scrollLeft=sx;
  $('.mktool').innerHTML=toolM();const pan=$('.s3pan'),cs=$('.mkcats')?.scrollLeft||0;pan.innerHTML={lib:mLib,say:mSay,voice:hVoice,idea:mIdea}[U.tab]();if($('.mkcats'))$('.mkcats').scrollLeft=cs;Dir.free.sel(U.sel);paint();thumbs();save()}
const sync=()=>{if(!Dir.playing&&!thumbs.on){Dir.free.sync(part());Dir.free.sel(U.sel)}};
/* מה הפריט הנבחר עושה */
const HOLD=()=>[['','לפי הפעולה'],...Object.entries(ITEMS).filter(([k])=>ITEM3[k]),...['📯','🎣','🔧','🪚','✂️','🖌️','🔦','🧹','💡','🗺️','🔭','🪣','🎁','🎈','🕯️','🪶','💰','🍲','🍎','🍞','🌷','🐟','🧭','🗝️'].filter(e=>EMI[e]).map(e=>[e,EMI[e].n])].filter((x,i,a)=>a.findIndex(y=>y[1]===x[1])===i);
function toolM(){const i=selIt();if(!i)return part().it.length?'<p class="mkno">לוחצים על דמות או על חפץ בבמה, וקובעים מה קורה.</p>':'';const k=kindOf(i.k),big=k==='o',o3=big&&i.k[0]!=='e',sel=(f,n,o)=>`<label><span>${n}</span><select data-mf="${f}">${opt(o,i[f]??'')}</select></label>`,acts=k==='p'?ACT3:k==='a'?ACTA:k==='v'?ACTV:ACTO,def=acts[0][0];
  const tb=(d,t,ic)=>`<button data-mt="${d}">${mi(ic)}<span>${t}</span></button>`;
  return`<div class="mkh">${ico(i.k)}${i.k[0]==='t'?`<label class="w"><span>מה כתוב כאן?</span><textarea data-mtxt rows="2" maxlength="80">${esc(i.txt||'')}</textarea></label>`:`<label class="w"><span>השם</span><input data-mnm maxlength="18" value="${esc(i.n||'')}" placeholder="${esc(CATA[i.k].n)}" autocomplete="off"></label>`}</div>
  <div class="mkf"><label><span>מה קורה?</span><select data-mf="act">${opt(acts,i.act||def)}</select></label>${k==='p'||k==='a'?`<label><span>רגש</span><select data-mf="emo">${opt(Object.entries(EMO),i.emo||'calm')}</select></label>`:''}
  ${sel('an','איך נכנסים לסצנה?',[['','כבר נמצאים בה'],['right','מצד ימין'],['left','מצד שמאל'],['pop','מופיעים פתאום'],['drop','יורדים מלמעלה']])}${sel('to','לאן זזים?',[['','נשארים במקום'],...part().it.filter(x=>x.id!==i.id).map(x=>[x.id,'אל '+nameOf(x)]),['R','יוצאים מצד ימין'],['L','יוצאים מצד שמאל']])}
  ${i.to?sel('w','מתי זזים?',[['','מיד'],['2','אחרי 2 שניות'],['4','אחרי 4 שניות'],['7','אחרי 7 שניות'],['e','אחרי שמסיימים לדבר']])+sel('run','באיזה קצב?',[['','רגיל'],['1','מהר']]):''}${k==='p'?sel('hold','מה יש ביד?',HOLD()):''}</div>
  <div class="mkt">${tb('big','להגדיל','plus')}${tb('small','להקטין','minus')}${i.k[0]==='e'?tb('flip','להפוך','flip')+tb('tilt','להטות','turn'):tb('turn','לסובב','turn')}${tb('up','להרים','up')}${tb('down','להוריד','down')}${tb('back','אחורה','back')}${tb('front','קדימה','front')}${tb('dup','לשכפל','dup')}${tb('say','שיגיד משהו','say')}${tb('del','למחוק','del')}</div>`}
const MI={minus:'<path d="M5 12h14"/>',flip:'<path d="M12 4v16M9 7L4 17h5zM15 7l5 10h-5z"/>',turn:'<path d="M19 12a7 7 0 11-2-5M19 4v4h-4"/>',back:'<path d="M12 19V6M7 11l5-5 5 5M5 3h14"/>',front:'<path d="M12 5v13M7 13l5 5 5-5M5 21h14"/>',dup:'<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V4H4v12h4"/>',say:'<path d="M4 5h16v11H11l-5 4v-4H4z"/>'};const mi=k=>IC[k]?svg(k):`<svg class="s3i" viewBox="0 0 24 24" aria-hidden="true">${MI[k]}</svg>`;
/* המאגר */
function mLib(){const f=film(),pt=part(),S=suggest(f.topic+' '+(f.plan||[]).join(' ')),q=bareW(U.q.replace(/\s/g,'')),qn=U.q.trim(),cats=[...(S.it.length||S.bg.length?[['su','מתאים לנושא']]:[]),...CATS,['bg','רקעים'],['wx','שעה ומזג אוויר']];if(!cats.some(c=>c[0]===U.cat))U.cat='ch';
  const as=k=>`<button class="mkas" draggable="true" data-as="${esc(k)}">${ico(k)}<span>${esc(CATA[k].n)}</span></button>`,bgb=k=>`<button class="mkas bg" data-bg="${k}" aria-pressed="${pt.p===k}">${pic('p',k,240,160)}<span>${PLACES[k].n}</span></button>`,ch=(d,o,v)=>`<div class="mkch">${o.map(([k,n])=>`<button class="chip" data-${d}="${k}" aria-pressed="${k===v}">${n}</button>`).join('')}</div>`;let h='';
  if(qn){const r=Object.keys(CATA).filter(k=>CATA[k].n.includes(qn)||(q.length>1&&bareW(CATA[k].n).includes(q))),b=Object.keys(PLACES).filter(k=>PLACES[k].n.includes(qn));h=(r.length?`<div class="mkgrid">${r.map(as).join('')}</div>`:'')+(b.length?`<h3>רקעים</h3><div class="mkgrid bgs">${b.map(bgb).join('')}</div>`:'')||'<p>לא נמצא במאגר. מנסים מילה אחרת, למשל: כלב, אופה, כדור.</p>'}
  else if(U.cat==='bg')h=`<div class="mkgrid bgs">${Object.keys(PLACES).map(bgb).join('')}</div>`;
  else if(U.cat==='wx')h=`<h3>השעה ביום</h3>${ch('tm',[['morning','בוקר'],['noon','צהריים'],['evening','ערב'],['night','לילה']],pt.t)}<h3>מזג האוויר</h3>${PLACES[pt.p].out&&pt.p!=='space'?ch('wx',Object.entries(WX3),pt.wx||'clear'):'<p>מזג אוויר מופיע ברקעים שבחוץ, כמו רחוב, פארק או ים.</p>'}`;
  else if(U.cat==='su')h=(S.it.length?`<div class="mkgrid">${S.it.map(as).join('')}</div>`:'')+(S.bg.length?`<h3>רקעים שמתאימים</h3><div class="mkgrid bgs">${S.bg.map(bgb).join('')}</div>`:'');
  else h=`<div class="mkgrid">${Object.keys(CATA).filter(k=>CATA[k].cat===U.cat).map(as).join('')}</div>`;
  return`<label class="mkl"><span>חיפוש במאגר</span><input type="search" data-mq value="${esc(U.q)}" placeholder="כלב, אופה, מאפייה" autocomplete="off"></label><div class="mkcats" role="group" aria-label="קבוצות">${cats.map(([k,n])=>`<button class="chip" data-cat="${k}" aria-pressed="${k===U.cat&&!qn}">${n}</button>`).join('')}</div>${h}`}
/* מה אומרים */
function mSay(){const pt=part(),who=[['_n','המספר'],...pt.it.filter(i=>i.k[0]!=='t').map(i=>[i.id,nameOf(i)])];
  return`<h2>מה אומרים בסצנה?</h2><p class="small">המשפטים נאמרים לפי הסדר. גם חיה או חפץ יכולים לדבר.</p>${pt.l.map((l,j)=>{const i=pt.it.find(x=>x.id===l.c),k=i?kindOf(i.k):'';return`<div class="mkln" data-j="${j}"><div class="mkf"><label><span>מי מדבר?</span><select data-lf="c">${opt(who,l.c)}</select></label>${i?`<label><span>איך?</span><select data-lf="m">${opt([['say','בקול'],['think','בלב']],l.m)}</select></label>`:''}${k==='p'||k==='a'?`<label><span>רגש</span><select data-lf="e">${opt([['','כמו קודם'],...Object.entries(EMO)],l.e||'')}</select></label>`:''}</div><label class="mkl"><span>${i?'המילים':'מה המספר מספר?'}</span><textarea data-lx rows="2" maxlength="180">${esc(l.x)}</textarea></label><div class="s3ic"><button data-lmv="-1" aria-label="להקדים את המשפט"${j?'':' disabled'}>${svg('up')}</button><button data-lmv="1" aria-label="לאחר את המשפט"${j<pt.l.length-1?'':' disabled'}>${svg('down')}</button><button data-ldel aria-label="למחוק את המשפט">${svg('del')}</button></div></div>`}).join('')||'<p>עוד אין משפטים. מוסיפים משפט ראשון.</p>'}
  <div class="row">${who.length>1?`<button class="btn navy" data-ladd="${U.sel&&who.some(w=>w[0]===U.sel)?U.sel:who[1][0]}">${svg('plus')}משפט של דמות</button>`:''}<button class="btn" data-ladd="_n">${svg('plus')}משפט של המספר</button></div>`}
function mIdea(){const f=film();return`<h2>הרעיון של הסרט</h2><label class="mkl"><span>הנושא</span><input data-ftp maxlength="80" value="${esc(f.topic||'')}" placeholder="למשל: חיפוש אוצר במדבר" autocomplete="off"></label><p class="small">לפי הנושא מופיעות במאגר ההצעות שמתאימות לו.</p>${PLN.map(([a,b],i)=>`<label class="mkl"><span>${a}</span><textarea data-fpl="${i}" rows="2" maxlength="200" placeholder="${b}">${esc((f.plan||[])[i]||'')}</textarea></label>`).join('')}<div class="row"><button class="btn navy" data-cat="su">לראות מה מתאים</button></div>`}
/* הוספה, גרירה ושינויים */
function addM(k,uv){const pt=part();if(pt.it.length>=MAXIT){U.msg='אפשר עד '+MAXIT+' פריטים בסצנה.';draw();return}push();const c=CATA[k].cat,i={id:uid(),k,x:0,z:.5,y:0,s:1},sky=Dir.free.sky(i),bd=c==='bd'||c==='sh',lg=['j:aron','j:shelf','j:sukkah','j:board','j:busst'].includes(k),xs=bd?[-3.2,3,0,-5.8,5.8]:sky?[2,-2,0,3.6,-3.6]:[0,1.5,-1.5,3,-3,.8,-.8,2.3,-2.3,3.9,-3.9];
  if(bd){i.z=-3.4}else if(sky){i.z=k==='t:title'?-.5:-1.5;i.y=k==='t:title'?0:2.9}else if(lg)i.z=-2.2;else if(kindOf(k)==='v')i.z=-.9;else i.z=[.5,.9,.1][pt.it.length%3];if(kindOf(k)==='p')i.r=0;
  const ds=xs.map(x=>[x,Math.min(9,...pt.it.filter(o=>Math.abs(o.z-i.z)<1.3&&Math.abs((o.y||0)-i.y)<1.5).map(o=>Math.abs(o.x-x)))]);i.x=k==='t:title'?0:(ds.find(d=>d[1]>=(bd?2.6:1.25))||ds.reduce((a,b)=>b[1]>a[1]?b:a))[0];if(k[0]==='t')i.txt=k==='t:title'?film().t:'';if(uv){const p=Dir.free.ray(uv[0],uv[1],i,sky);if(p){i.x=clampX(p.x);if(sky)i.y=Math.max(.2,Math.min(5,p.y-.4));else i.z=clampZ(p.z)}}
  pt.it.push(i);U.sel=i.id;U.msg='';draw();sync()}
const clampX=x=>Math.max(-6.5,Math.min(6.5,x)),clampZ=z=>Math.max(-6,Math.min(2.6,z));
const uvM=e=>{const r=$('.s3cv').getBoundingClientRect();return[(e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height]};let dg=null;
function downM(e){if(Dir.playing||thumbs.on||root.classList.contains('cinema'))return;const[u,v]=uvM(e),id=Dir.free.pick(u,v);if(id!==U.sel){U.sel=id;U.msg='';draw()}if(!id)return;const i=selIt();if(!i)return;const sky=Dir.free.sky(i)||(i.y||0)>1.2,q=Dir.free.proj(i);dg={i,sky,du:u-q[0],dv:v-q[1],u,v,on:0};try{e.currentTarget.setPointerCapture(e.pointerId)}catch(_){}e.preventDefault()}
function moveM(e){if(!dg)return;const[u,v]=uvM(e);if(!dg.on){if(Math.hypot(u-dg.u,v-dg.v)<.012)return;dg.on=1;push()}const p=Dir.free.ray(u-dg.du,v-dg.dv,dg.i,dg.sky);if(!p)return;dg.i.x=clampX(p.x);if(dg.sky)dg.i.y=Math.max(0,Math.min(5.5,p.y));else dg.i.z=clampZ(p.z);sync()}
function upM(){if(!dg)return;const d=dg;dg=null;if(d.on){save();$('[data-undo]').disabled=false}}
function toolA(t){const pt=part(),i=selIt();if(!i)return;if(t==='say'){sayM(i.id);return}push();if(t==='big')i.s=Math.min(3.5,(i.s||1)*1.18);if(t==='small')i.s=Math.max(.3,(i.s||1)/1.18);if(t==='flip')i.f=i.f?0:1;if(t==='tilt')i.tl=((i.tl||0)+1+3)%7-3;if(t==='turn')i.r=((i.r||0)+Math.PI/4)%(Math.PI*2);if(t==='up')i.y=Math.min(5.5,(i.y||0)+.25);if(t==='down')i.y=Math.max(0,(i.y||0)-.25);if(t==='back')i.z=clampZ(i.z-.5);if(t==='front')i.z=clampZ(i.z+.5);
  if(t==='dup'&&pt.it.length<MAXIT){const c={...clone(i),id:uid(),x:clampX(i.x+(i.x>3?-1:1))};pt.it.push(c);U.sel=c.id}if(t==='del')delIt(i);draw();sync()}
function delIt(i){const pt=part();pt.it.splice(pt.it.indexOf(i),1);pt.l=pt.l.filter(l=>l.c!==i.id);pt.it.forEach(x=>{if(x.to===i.id)delete x.to});U.sel=null}
function sayM(id){push();const pt=part();pt.l.push(L(id,'','','','say',''));U.tab='say';draw();const t=[...$$('[data-lx]')].pop();if(t){t.focus({preventScroll:true});t.scrollIntoView({block:'nearest'})}}
function clickM(d,has,b){const f=film(),pt=part(),ask=U.ask;U.ask='';U.msg='';
  if(d.tab){U.tab=d.tab;draw()}else if(d.as)addM(d.as);else if(d.sel){U.sel=U.sel===d.sel?null:d.sel;draw()}else if(d.mt)toolA(d.mt);else if(d.cat){U.cat=d.cat;U.q='';U.tab='lib';draw()}
  else if(d.bg){push();pt.p=d.bg;draw();preview()}else if(d.tm){push();pt.t=d.tm;draw();preview()}else if(d.wx){push();pt.wx=d.wx;draw();preview()}
  else if(d.msc){U.part=+d.msc;U.sel=null;draw();preview()}else if(has('mscadd')){push();f.parts.splice(U.part+1,0,newSc(pt.p,pt.t,pt.wx));U.part++;U.sel=null;draw();preview()}
  else if(has('mscdup')){push();const c=clone(pt),m={};c.it.forEach(i=>{m[i.id]=i.id=uid()});pt.it.forEach((o,j)=>{m[o.id]=c.it[j].id});c.it.forEach(i=>{if(m[i.to])i.to=m[i.to]});c.l.forEach(l=>{if(m[l.c])l.c=m[l.c];delete l.r;delete l.rf});f.parts.splice(U.part+1,0,c);U.part++;U.sel=null;draw();preview()}
  else if(d.mscmv){const j=U.part+ +d.mscmv;if(!f.parts[j])return true;push();[f.parts[U.part],f.parts[j]]=[f.parts[j],f.parts[U.part]];U.part=j;draw()}else if(has('mscdel')){if(ask!=='sc'){U.ask='sc';draw();return true}push();f.parts.splice(U.part,1);U.part=Math.max(0,U.part-1);U.sel=null;draw();preview()}
  else if(has('undo')){const u=U.undo.pop();if(u){f.parts=JSON.parse(u);draw();preview()}}
  else if(d.ladd)sayM(d.ladd);else if(d.lmv||has('ldel')){const j=+b.closest('[data-j]').dataset.j;push();if(has('ldel'))pt.l.splice(j,1);else{const q=j+ +d.lmv;[pt.l[j],pt.l[q]]=[pt.l[q],pt.l[j]]}draw()}
  else return false;return true}
function unrecL(l){if(l.r){H.recDel(l.r);AU.drop(l.r);delete l.r;delete l.rf}}
function inputM(t,d){const f=film(),pt=part(),i=selIt();if('mq'in d){U.q=t.value;const p=t.selectionStart;draw();const n=$('[data-mq]');n.focus({preventScroll:true});try{n.setSelectionRange(p,p)}catch(_){}}else if('mtxt'in d&&i){i.txt=t.value;clearTimeout(inputM.t);inputM.t=setTimeout(()=>{if(U&&U.mk)sync()},250)}else if('mnm'in d&&i){const o=vkey(i);i.n=t.value.trim();if(!i.n)delete i.n;if(f.vs[o])f.vs[vkey(i)]=f.vs[o];const s=$(`[data-sel="${i.id}"] span:last-child`);if(s)s.textContent=nameOf(i)}
  else if('lx'in d){const l=pt.l[+t.closest('[data-j]').dataset.j];l.x=t.value;unrecL(l)}else if('ftp'in d)f.topic=t.value;else if(d.fpl!=null){f.plan=f.plan||['','',''];f.plan[+d.fpl]=t.value;const ie=$('.mkidea'),q=ideaOf();ie.hidden=!q;ie.innerHTML=q?`<b>התוכנית לסצנה:</b> ${esc(q)}`:''}else return false;save();return true}
function changeM(t,d){const pt=part(),i=selIt();if(d.mf&&i){push();const v=t.value;if(v)i[d.mf]=v;else delete i[d.mf];draw();sync();$(`[data-mf="${d.mf}"]`)?.focus({preventScroll:true});return true}if(d.lf){const j=+t.closest('[data-j]').dataset.j,l=pt.l[j];push();l[d.lf]=t.value;if(d.lf==='c'){unrecL(l);if(t.value==='_n')l.m='say'}draw();$(`[data-j="${j}"] [data-lf="${d.lf}"]`)?.focus({preventScroll:true});return true}return false}
function keyM(e){const i=U&&U.mk&&U.view==='edit'&&!Dir.playing&&selIt();if(!i||/INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName||'')||!document.contains(root))return;const m={ArrowRight:['x',.2],ArrowLeft:['x',-.2],ArrowUp:['z',-.2],ArrowDown:['z',.2]}[e.key];if(m){e.preventDefault();if(!e.repeat)push();const a=m[0]==='z'&&(i.y||0)>1.2?'y':m[0];if(a==='y')i.y=Math.max(0,i.y-m[1]);else i[a]=(a==='x'?clampX:clampZ)(i[a]+m[1]);sync();save()}else if(e.key==='Delete'||e.key==='Backspace'){e.preventDefault();push();delIt(i);draw();sync()}}

/* ---------- תמונות של המאגר ---------- */
const pic=(k,id,w,h)=>`<canvas data-p3="${k}${id}" width="${w}" height="${h}" aria-hidden="true"></canvas>`;
const paint=()=>$$('canvas[data-p3]').forEach(c=>{const s=T[c.dataset.p3];if(s)c.getContext('2d').drawImage(s,0,0,c.width,c.height)});
function thumbs(rdy){const need=[...new Set($$('canvas[data-p3]').map(c=>c.dataset.p3))].filter(k=>!T[k]);if(!need.length||thumbs.on)return;if(!rdy&&need.some(k=>k[0]==='i'||PLACES[k.slice(1)]?.free)){const s=sig;emAll().then(()=>{if(root&&s===sig&&!Dir.playing)thumbs(1)});return}thumbs.on=1;const my=sig;(function next(){if(!root||my!==sig||Dir.playing){thumbs.on=0;return}for(let i=0;i<4&&need.length;i++){const q=need.shift(),k=q[0],c=document.createElement('canvas');c.width=k==='p'?240:176;c.height=k==='p'?160:k==='i'?150:176;try{Dir.thumb(k,q.slice(1),c.width,c.height,c.getContext('2d'))}catch(e){}T[q]=c}paint();if(need.length)return setTimeout(next,0);thumbs.on=0;fitS(1);preview()})()}
/* ---------- דף הבית של האולפן ---------- */
function home(){flush();stop();U={view:'home',lib:U?.lib||0,del:''};const lib=library();
  root.innerHTML=`<section class="s3hero"><div><h1>אולפן הסרטים</h1><p>כותבים סיפור או בוחרים סיפור מהספרייה, והדמויות משחקות אותו: הולכות, יושבות, מצביעות, שמחות ומדברות.</p><button class="btn primary lg" data-new="blank">${svg('pen')}לכתוב סיפור משלי</button></div>${pic('p','street',240,160)}</section>
  <section class="s3mk"><div><h2>היוצר הצעיר</h2><p>ליוצרים מתקדמים: סרט שלם מאפס. ממציאים את הנושא, מעמידים על הבמה דמויות, חיות, בניינים ומזג אוויר, וקובעים מה כל אחד עושה ומה הוא אומר.</p><button class="btn lg" data-mk>${svg('plus')}ליצור סרט מאפס</button></div><div class="s3mkp" aria-hidden="true">${emPic('🚀')}${emPic('🦁')}${pic('c','pilot',176,176)}${emPic('🏝️')}${pic('c','shepherd',176,176)}${emPic('🐪')}</div></section>
  ${H.films.length?`<section class="card"><h2>הסרטים שלי</h2><div class="s3cards">${H.films.slice().reverse().map(f=>`<div class="s3card"><button data-openf="${f.id}">${pic('p',f.parts[0].p,240,160)}<b>${esc(f.t)}</b><span class="small">${f.parts.length===1?'סצנה אחת':f.parts.length+' סצנות'}${f.free?', היוצר הצעיר':''}</span></button><div class="row"><button class="btn sm" data-playf="${f.id}">${svg('play')}הקרנה</button><button class="btn sm quiet" data-delf="${f.id}">מחיקה</button></div></div>`).join('')}</div></section>`:''}
  <section class="card"><h2>סיפורים מוכנים להסרטה</h2><p class="small">התסריט כבר כתוב. אפשר לצפות, לשנות מה שרוצים ולהוסיף קולות.</p><div class="s3cards">${STORIES.map(s=>`<div class="s3card"><button data-new="${s.id}">${pic('p',s.parts[Math.min(1,s.parts.length-1)].p,240,160)}<b>${esc(s.t)}</b></button></div>`).join('')}</div></section>
  <section class="card"><h2>סיפורים מהספרייה</h2><p class="small">בוחרים סיפור, והאולפן מחלק אותו לסצנות ומכין תסריט ראשון. משם ממשיכים לבנות לבד.</p><div class="row s3lv" role="group" aria-label="דרגה">${[0,1,2,3,4,5].map(n=>`<button class="chip" data-lib="${n}" aria-pressed="${n===U.lib}">${n?'דרגה '+n:'הכול'}</button>`).join('')}</div><div class="s3lib">${lib.filter(s=>!U.lib||s.lvl===U.lib).map(s=>`<button data-new="lib:${esc(s.id)}"><b>${esc(s.t)}</b><span class="small">דרגה ${s.lvl}</span></button>`).join('')}</div></section>`;
  thumbs()}
let LIB=null;function library(){if(LIB&&LIB.src===H.library)return LIB;LIB=H.library.filter(s=>{if(STORIES.some(q=>q.t===s.t))return false;const f=fromText(s.t,splitStory(s.s));const n=f.cast.length;return actsIn(f)>=3&&n}).sort((a,b)=>a.lvl-b.lvl);LIB.src=H.library;return LIB}
function create(k){let f;if(k==='blank'){f={v:3,t:'הסרט שלי',cast:[{id:'yossi',n:CHARS.yossi.n,v:'kid'},{id:'dani',n:CHARS.dani.n,v:'kid'}],nv:'happy',cc:1,parts:['calm','worried','happy'].map((e,i)=>({p:'garden',t:['morning','noon','evening'][i],e,l:[],txt:''}))}}
  else if(k.startsWith('lib:')){const s=H.library.find(x=>String(x.id)===k.slice(4));f=fromText(s.t,s.g||splitStory(s.s))}
  else{const s=STORIES.find(x=>x.id===k);f={v:3,t:s.t,nv:'happy',cc:1,cast:s.cast.map(([id,n])=>({id,n:n||CHARS[id].n,v:voxOf(id)})),parts:clone(s.parts).map(p=>({...p,txt:p.l.filter(l=>l.c==='_n').map(l=>l.x).join(' ')}))}}
  f.id=uid();while(H.films.length>=20)H.films.shift();H.films.push(f);H.track&&H.track();edit(f,k==='blank'?'story':'script')}
/* ---------- העורך ---------- */
function edit(f,tab){if(f.free)return editM(f);U={view:'edit',film:f,tab:tab||'script',part:0,open:-1,msg:'',ask:'',info:{},only:null};
  root.innerHTML=`<div class="s3top"><button class="btn sm" data-home>‹ הסרטים שלי</button><input class="s3name" data-title maxlength="40" value="${esc(f.t)}" aria-label="שם הסרט"><button class="btn primary lg" data-playall>${svg('play')}הקרנת הסרט</button></div>
  <div class="s3main"><div class="s3left"><div class="s3cin"><div class="s3stage"><div class="s3cv"></div><div class="f3-bub"></div><div class="s3chip"></div><div class="s3cap" hidden></div><div class="s3fade"></div><div class="s3card2" hidden></div></div><div class="s3ctl"><button class="btn" data-pause>השהיה</button><button class="btn" data-again>מהתחלה</button><button class="btn" data-exit>חזרה לתסריט</button></div></div>
  <div class="s3under"><button class="btn" data-playpart></button><button class="btn" data-tog="mute"></button><button class="btn" data-tog="cc"></button><button class="btn" data-video>הורדת הסרט כווידאו</button></div><p class="s3msg" role="status"></p><p class="small" id="copied" role="status"></p></div>
  <div class="s3ed"><div class="s3tabs" role="tablist">${[['story','הסיפור'],['cast','הדמויות'],['script','התסריט'],['voice','קולות ודיבוב']].map(([k,n])=>`<button role="tab" data-tab="${k}">${n}</button>`).join('')}</div><div class="s3pan card"></div></div></div>`;
  start();Dir.use(scb);$('.s3cv').append(el);state=null;draw();fitS(1);slast=performance.now();if(!sraf)sraf=requestAnimationFrame(sloop);save()}
const scenes=()=>`<div class="s3sc" role="group" aria-label="הסצנות">${film().parts.map((p,i)=>`<button data-part="${i}" aria-pressed="${i===U.part}"><b>${pname(i,film().parts.length)}</b><span>${PLACES[p.p].n}</span></button>`).join('')}${film().parts.length<8?`<button class="s3add" data-addsc aria-label="להוסיף סצנה">${svg('plus')}<span>סצנה</span></button>`:''}</div>`;
function draw(){if(!U||U.view!=='edit')return;if(U.mk)return drawM();const f=film();if(U.part>=f.parts.length)U.part=f.parts.length-1;f.parts.forEach(p=>p.l.forEach(l=>fix(l,p)));const pt=part();if(U.open>=pt.l.length)U.open=-1;
  $$('[data-tab]').forEach(b=>b.setAttribute('aria-selected',b.dataset.tab===U.tab));$('[data-playpart]').innerHTML=svg('play')+'רק ה'+pname(U.part,f.parts.length);tog();
  const sc=$$('.s3row').map(r=>r.scrollLeft),h={story:hStory,cast:hCast,script:hScript,voice:hVoice}[U.tab]();$('.s3pan').innerHTML=h;const rw=$$('.s3row');if(rw.length===sc.length)rw.forEach((r,i)=>r.scrollLeft=sc[i]);$('.s3msg').textContent=U.msg;paint();thumbs();save()}
const tog=()=>{const m=$('[data-tog=mute]'),c=$('[data-tog=cc]');m.textContent=film().mute?'קול: כבוי':'קול: פועל';m.setAttribute('aria-pressed',!film().mute);c.textContent=film().cc?'כתוביות: מוצגות':'כתוביות: כבויות';c.setAttribute('aria-pressed',!!film().cc)};
/* לשונית 1: הסיפור */
function checks(pt,tx){const t=tx||'',n=pt.l;return[['מי?',n.some(l=>l.c!=='_n')],['איפה?',!!Script({cast:[],parts:[]}).place(t+' ')||n.length>0&&U.info[U.part]===undefined],['מתי?',!!Script({cast:[]}).time(t)],['מה קרה?',n.some(l=>l.c!=='_n'&&!['stand','stop'].includes(l.a))]]}
function hStory(){const f=film();return`<h2>כותבים את הסיפור</h2><p class="small">כותבים משפטים קצרים וברורים: מי, איפה, מה הוא עושה ואיך הוא מרגיש. למשל: <b>בבוקר יוסי הלך אל העץ. הוא היה עצוב. דני אמר: בוא נשחק!</b></p>
  ${f.parts.map((p,i)=>{const r=U.info[i];return`<div class="s3st"><div class="s3sth"><h3>${pname(i,f.parts.length)}</h3>${f.parts.length>2?`<button class="btn sm quiet" data-delsc="${i}">${U.ask==='sc'+i?'בטוח? לוחצים שוב':'מחיקת הסצנה'}</button>`:''}</div><textarea data-txt="${i}" rows="4" maxlength="900" aria-label="הסיפור: ${pname(i,f.parts.length)}" placeholder="${['איפה ומתי זה קורה? מי נמצא שם?','מה קרה פתאום? מה עשו?','איך זה נגמר? מה הרגישו?'][i===0?0:i===f.parts.length-1?2:1]}">${esc(p.txt||'')}</textarea><div class="row"><button class="btn navy" data-make="${i}">${U.ask==='mk'+i?'להחליף את התסריט של הסצנה? לוחצים שוב':'להפוך לתסריט'}</button></div>${r?`<div class="s3info" role="status">${r}</div>`:''}</div>`}).join('')}
  <div class="row">${f.parts.length<8?`<button class="btn" data-addsc>${svg('plus')}הוספת סצנה</button>`:''}<button class="btn" data-tab="script">להמשיך לתסריט</button></div>
  <details class="s3help"><summary>אילו מילים האולפן מבין?</summary><p><b>פעולות:</b> ${[...new Set(Object.values(ACTS).filter(a=>a.k!=='v').map(a=>a.v[0]))].join(', ')}.</p><p><b>רגשות:</b> ${Object.values(EMO).join(', ')}.</p><p><b>חפצים:</b> ${Object.values(ITEMS).join(', ')}.</p><p><b>מקומות:</b> ${Object.values(PLACES).filter(p=>!p.free).map(p=>p.n).join(', ')}.</p><p>משפט שאין בו פעולה מהרשימה נשאר בסרט, והמספר מקריא אותו.</p></details>`}
function make(i){const f=film(),p=f.parts[i],tx=(p.txt||'').trim();if(!tx){U.info[i]='קודם כותבים כאן לפחות משפט אחד.';draw();return}if(p.l.length&&U.ask!=='mk'+i&&!p.auto){U.ask='mk'+i;draw();return}U.ask='';const S=Script(f),n0=f.cast.map(c=>c.id),pl=S.place(tx+' '),ti=S.time(tx),mo=S.mood(tx);if(pl)p.p=pl;if(ti)p.t=ti;if(mo)p.e=mo;
  if(i>0){const pv=f.parts[i-1].l.filter(l=>l.c!=='_n').pop();if(pv)S.last=pv.c}p.l.forEach(l=>l.r&&H.recDel(l.r));p.l=S.scene(tx,p);p.auto=1;const a=p.l.filter(l=>l.c!=='_n'),nw=f.cast.filter(c=>!n0.includes(c.id)&&a.some(l=>l.c===c.id||l.t===c.id));
  /* דמויות פתיחה שאף אחד לא השתמש בהן מפנות מקום */
  if(f.parts.every(q=>q.l.length||!q.txt))f.cast=f.cast.filter(c=>f.parts.some(q=>q.l.some(l=>l.c===c.id||l.t===c.id))||!n0.includes(c.id));if(!f.cast.length)f.cast=[{id:'yossi',n:CHARS.yossi.n,v:'kid'}];
  U.part=i;U.info[i]=(a.length?`<b>מוכן.</b> מה יקרה בסצנה: ${a.map(l=>sentence(l,p)).join(' ')}`:'לא מצאתי פעולה שהאולפן מכיר, ולכן המספר יקריא את המשפטים. אפשר להוסיף מילים כמו הולך, יושב, מצביע או שמח.')+(nw.length?` <br>דמויות חדשות: ${nw.map(c=>esc(c.n)).join(', ')}.`:'')+`<div class="s3chk">${[['מי',a.length],['איפה',pl],['מתי',ti],['מה קרה',a.some(l=>!['stand','stop'].includes(l.a))],['מה הרגישו',a.some(l=>l.e)]].map(([n,v])=>`<span class="${v?'on':''}">${v?svg('ok'):''}${n}${v?'':'?'}</span>`).join('')}</div>`;draw();preview()}
/* לשונית 2: הדמויות */
function hCast(){const f=film();return`<h2>מי משחק בסרט?</h2><p class="small">עד 8 דמויות. לוחצים כדי להוסיף או להסיר.</p>${GR.map(([g,n])=>`<h3>${n}</h3><div class="s3row wrap">${Object.entries(CHARS).filter(([id,d])=>d.k===g&&id!=='man').map(([id])=>`<button class="s3pick" data-ch="${id}" aria-pressed="${f.cast.some(c=>c.id===id)}">${pic('c',id,176,176)}${esc(nm(id))}</button>`).join('')}</div>`).join('')}
  <h3>איך קוראים להם?</h3><div class="s3names">${f.cast.map(c=>`<label>${pic('c',c.id,88,88)}<input data-name="${c.id}" maxlength="14" value="${esc(c.n)}" aria-label="השם של ${CHARS[c.id].n}"></label>`).join('')}</div>`}
/* לשונית 3: התסריט */
function hScript(){const f=film(),pt=part();return`${scenes()}<h3>איפה זה קורה?</h3><div class="s3row">${Object.entries(PLACES).filter(([,p])=>!p.free).map(([k,p])=>`<button class="s3pick pl" data-pl="${k}" aria-pressed="${k===pt.p}">${pic('p',k,240,160)}${p.n}</button>`).join('')}</div>
  <div class="s3two"><label><span>מתי?</span><select data-pt="t">${opt(Object.entries(TIMES).map(([k,v])=>[k,v[0]]),pt.t)}</select></label><label><span>מה מרגישים בסצנה?</span><select data-pt="e">${opt(Object.entries(EMO),pt.e)}</select></label></div>
  <h3>מה קורה?</h3><div>${pt.l.map((l,i)=>lineH(l,i,pt)).join('')||'<p>עדיין אין שורות. מוסיפים שורה ראשונה, או כותבים בלשונית ׳הסיפור׳.</p>'}</div>
  <div class="row"><button class="btn navy" data-add="c">${svg('plus')}מה הדמות עושה</button><button class="btn" data-add="n">${svg('plus')}משפט של המספר</button></div>`}
function lineH(l,i,pt){const op=U.open===i,n=l.c==='_n',h=`<button class="s3lh" data-open="${i}" aria-expanded="${op}">${n?`<span class="nr">${svg('pen')}</span>`:pic('c',l.c,88,88)}<b data-s="${i}">${sentence(l,pt)}</b>${svg(op?'up':'down')}</button>`;if(!op)return`<div class="s3ln" data-ln="${i}">${h}</div>`;
  const tools=`<div class="s3ic w"><button data-mv="-1" aria-label="להזיז למעלה">${svg('up')}</button><button data-mv="1" aria-label="להזיז למטה">${svg('down')}</button><button data-del aria-label="למחוק את השורה">${svg('del')}</button></div>`;
  if(n)return`<div class="s3ln open" data-ln="${i}">${h}<div class="s3lb"><label class="w"><span>מה המספר אומר?</span><textarea data-f="x" rows="2" maxlength="220">${esc(l.x)}</textarea></label>${tools}</div></div>`;
  const a=ACTS[l.a],tg=targets(l,pt),v=CHARS[l.c].k==='v',gv=l.a==='give'||l.a==='throw';
  return`<div class="s3ln open" data-ln="${i}">${h}<div class="s3lb"><label><span>מי?</span><select data-f="c">${opt(film().cast.map(c=>[c.id,c.n]),l.c)}</select></label><label><span>מה עושה?</span><select data-f="a">${opt(ACT(l.c).map(([k])=>[k,verb(l.c,k)]),l.a)}</select></label>
  ${gv?`<label><span>איזה חפץ?</span><select data-f="i">${opt(Object.entries(ITEMS),l.i)}</select></label>`:''}${a.t?`<label><span>${gv?'למי?':(a.p||'את')+' מה?'}</span><select data-f="t">${tg.length?opt(tg,l.t):'<option value="">אין במקום הזה</option>'}</select></label>`:''}
  ${v?'':`<label><span>מה מרגיש?</span><select data-f="e">${opt([['','כמו הסצנה'],...Object.entries(EMO)],l.e)}</select></label>`}<label><span>אומר או חושב?</span><select data-f="m">${opt([['say','אומר בקול'],['think','חושב בלב']],l.m)}</select></label>
  <label class="w"><span>המילים שלו</span><input data-f="x" maxlength="120" value="${esc(l.x)}" placeholder="אפשר להשאיר ריק" autocomplete="off"></label><label class="w"><span>משפטים מוכנים</span><select data-ph>${opt([['','לבחור מהרשימה'],...[...(PHRASES[l.e||pt.e]||[]),...PHRASES.any].map(x=>[x,x])],'')}</select></label>${tools}</div></div>`}
/* לשונית 4: קולות ודיבוב */
const spoken=()=>film().parts.flatMap((p,i)=>p.l.map((l,j)=>({p:i,j,l})).filter(q=>q.l.x&&q.l.x.trim()));
function hVoice(){const f=film(),V=Object.entries(VOX).map(([k,v])=>[k,v[0]]),sp=f.free?allIt(f).filter((i,j,a)=>f.parts.some(p=>p.l.some(l=>l.c===i.id&&l.x))&&a.findIndex(q=>vkey(q)===vkey(i)&&f.parts.some(p=>p.l.some(l=>l.c===q.id&&l.x)))===j).map(i=>({id:i.id,n:nameOf(i)})):f.cast.filter(c=>f.parts.some(p=>p.l.some(l=>l.c===c.id&&l.x)));let lastP=-1;
  return`<h2>קולות ודיבוב</h2><p class="small">לכל דמות בוחרים קול מהספרייה. אפשר גם להקליט את עצמכם, ואז הדמות מדברת בקול שלכם.${!AU.hasDevice&&!H.voice?' <b>במכשיר הזה אין קול עברי, ולכן כדאי להקליט.</b>':''}</p>
  <h3>ספריית הקולות</h3><div class="s3vx">${[['_n','המספר'],...sp.map(c=>[c.id,c.n])].map(([id,n])=>`<div>${id==='_n'?`<span class="nr">${svg('pen')}</span>`:face(id)}<b>${esc(n)}</b><select data-vx="${id}" aria-label="הקול של ${esc(n)}">${opt(V,vx(id))}</select><button class="btn sm" data-try="${id}">${svg('play')}לשמוע</button></div>`).join('')}</div>
  <h3>מקליטים דיבוב</h3>${spoken().map(q=>{const k=q.p+'.'+q.j,on=mic&&mic.k===k,h=q.p!==lastP?`<h4>${pname(q.p,f.parts.length)}</h4>`:'';lastP=q.p;return h+`<div class="s3dub${q.l.r?' has':''}"><div><b>${q.l.c==='_n'?'המספר':esc(nm(q.l.c))}${q.l.e?` <span class="small">(${EMO[q.l.e]})</span>`:''}</b><p>${esc(q.l.x)}</p></div><div class="row"><button class="btn sm" data-hear="${k}">${svg('play')}לשמוע</button>${H.canRec?`<button class="btn sm ${on?'s3recon':''}" data-rec="${k}">${svg(on?'stop':'mic')}${on?'סיום ההקלטה':q.l.r?'להקליט שוב':'להקליט'}</button>`:''}${q.l.r?`<select data-rf="${k}" aria-label="שינוי הקול">${opt(Object.entries(RFX),q.l.rf||0)}</select><button class="btn sm quiet" data-unrec="${k}">מחיקת ההקלטה</button>`:''}</div></div>`}).join('')||'<p>עוד אין בתסריט משפטים. מוסיפים מילים לדמויות, ואז מקליטים.</p>'}
  <p class="small">ההקלטות נשמרות במכשיר הזה בלבד.</p>`}
const at=k=>{const[p,j]=k.split('.').map(Number);return film().parts[p]?.l[j]};
async function hear(l){AU.stop();AU.wake();const v=vx(l.c),r=await Promise.race([AU.prep(l.x,v,l,true),new Promise(ok=>setTimeout(()=>ok(null),5000))]);if(r)AU.play(r);else if(l.r)say('ההקלטה לא נמצאה במכשיר הזה. אפשר להקליט שוב.');else if(!AU.device(l.x,v))say('אין קול עברי זמין עכשיו במכשיר הזה. אפשר להקליט בקול שלכם.')}
const say=t=>{U.msg=t;const m=$('.s3msg');if(m)m.textContent=t};
async function record(k){if(mic){const M=mic;mic=null;clearTimeout(M.t);const r=await M.m.stop(),l=M.l;if(r.blob&&r.dur>.3){const id=uid();try{await H.recPut(id,r.blob);if(l.r){H.recDel(l.r);AU.drop(l.r)}l.r=id;l.rf=l.rf||0;say('ההקלטה נשמרה.')}catch(e){say('ההקלטה לא נשמרה. מנסים שוב.')}}else say('לא נקלט קול. מנסים שוב, קרוב למיקרופון.');if(U&&U.view==='edit')draw();if(M.k===k)return}
  AU.stop();const m=H.mic();try{await m.start();mic={k,l:at(k),m,t:setTimeout(()=>record(k),20000)};say('מקליטים. בסוף לוחצים על ׳סיום ההקלטה׳.');draw()}catch(e){say('המיקרופון לא נפתח. מאשרים לדפדפן להשתמש במיקרופון ומנסים שוב.')}}
/* ---------- הקרנה ---------- */
function preview(){if(U&&U.view==='edit'&&!Dir.playing&&!thumbs.on){if(U.mk){Dir.free.load(part(),true);Dir.free.sel(U.sel)}else Dir.load(part(),film().cast);const c=$('.s3chip');c.hidden=false;c.textContent=pname(U.part,film().parts.length)}}
const scb={bubble:b=>{if(vid)vid.b=b[0]||null;state={bub:$('.f3-bub')};bub(b);state=null},cc:()=>!!film()?.cc,capOn:()=>{const c=$('.s3cap');return!!c&&!c.hidden},
  caption:t=>{const c=$('.s3cap');if(!c)return;const v=film().cc?t:'';c.hidden=!v;c.textContent=v;if(vid)vid.c=v},part:i=>{const c=$('.s3chip');if(!c)return;c.hidden=i<0;c.textContent=i<0?'':pname(i,film().parts.length)},fade:v=>$('.s3fade')?.classList.toggle('on',!!v),
  card:k=>{const c=$('.s3card2'),f=film();if(!c)return;c.hidden=!k;if(vid)vid.k=k;if(!k)return;if(k==='title')c.innerHTML=`<h2>${esc(f.t)}</h2><p>${f.free?(f.topic&&f.topic!==f.t?esc(f.topic):''):f.cast.map(x=>esc(x.n)).join(', ')}</p>`;else{c.innerHTML=`<h2>${k==='end'?'סוף':'סוף הסצנה'}</h2><div><button class="btn primary" data-again>לצפות שוב</button><button class="btn" data-exit>${film().free?'חזרה לעריכה':'חזרה לתסריט'}</button></div>`;if(vid)setTimeout(endVid,1200)}},
  honk:()=>{film().mute||AU.honk()},line(){},voice(x,a,l){if(film().mute||/novoice/.test(location.hash))return null;const v=a?vx(a.id):vx('_n'),r=AU.get(x,v,l);return r?AU.play(r):AU.device(x,v)}};
async function play(only){const f=film(),ps=only==null?f.parts:[f.parts[only]];if(f.free&&!ps.some(p=>p.it.length||p.l.length)){say('הבמה עדיין ריקה. בוחרים מהמאגר לפחות פריט אחד.');return}if(!f.free&&!ps.some(p=>p.l.length)){say('התסריט עדיין ריק. כותבים סיפור או מוסיפים לפחות שורה אחת.');return}
  if(mic)await record(mic.k);U.only=only;U.msg='';say('');AU.stop();AU.wake();Dir.stop();sig++;const my=sig;root.classList.add('cinema');document.body.classList.add('s3cinema');$('.s3cap').hidden=true;$('.s3card2').hidden=false;$('.s3card2').innerHTML=`<h2>${esc(f.t)}</h2><p>מכינים את הקולות…</p>`;$('[data-pause]').textContent='השהיה';fitS(1);$('[data-exit]').focus({preventScroll:true});
  if(!f.mute){const L0=ps.flatMap(p=>p.l).filter(l=>l.x&&l.x.trim());await Promise.race([Promise.all(L0.map(l=>AU.prep(l.x,vx(l.c),l,false))),new Promise(ok=>setTimeout(ok,4500))]);/* משפט חסר מוכן ברקע לפעם הבאה */(async()=>{for(const l of L0){if(AU.limited||!root)break;await AU.prep(l.x,vx(l.c),l,true)}})()}
  if(my!==sig||!root)return;scb.card('');Dir.play({t:f.t,free:f.free,cast:f.cast,parts:f.parts},only)}
function exitCin(){if(vid)endVid(true);sig++;AU.stop();Dir.stop();root.classList.remove('cinema');document.body.classList.remove('s3cinema');$('.s3card2').hidden=true;$('.s3cap').hidden=true;$('.s3fade').classList.remove('on');scb.bubble([]);fitS(1);preview();thumbs()}
/* ---------- קובץ וידאו ---------- */
function video(){if(!(window.MediaRecorder&&HTMLCanvasElement.prototype.captureStream)){say('הדפדפן הזה לא יכול לשמור וידאו. אפשר להקרין את הסרט מכאן.');return}
  const cv=document.createElement('canvas');cv.width=1280;cv.height=800;const st=cv.captureStream(30),tap=AU.tap();if(tap)tap.stream.getAudioTracks().forEach(t=>st.addTrack(t));const ty=['video/mp4;codecs=avc1.42E01F,mp4a.40.2','video/webm;codecs=vp9,opus','video/webm'].find(t=>MediaRecorder.isTypeSupported(t));let r;try{r=new MediaRecorder(st,{mimeType:ty,videoBitsPerSecond:5e6})}catch(e){say('שמירת הווידאו לא הצליחה כאן.');return}
  const ch=[];r.ondataavailable=e=>{if(e.data&&e.data.size)ch.push(e.data)};vid={cv,x:cv.getContext('2d'),r,ch,tap,ty,b:null,c:'',k:'title'};root.classList.add('recording');r.start(500);play(null).then(()=>{if(!Dir.playing&&vid)endVid(true)})}
function endVid(cancel){const v=vid;if(!v)return;vid=null;root?.classList.remove('recording');v.r.onstop=()=>{v.tap&&v.tap.off();if(cancel===true){say('שמירת הווידאו בוטלה.');return}const t=v.ty.split(';')[0];H.saveVideo((film()?.t||'סרט').replace(/[^\p{L}\p{N} ._-]/gu,'')+(t==='video/mp4'?'.mp4':'.webm'),new Blob(v.ch,{type:t}))};try{v.r.stop()}catch(e){}if(cancel!==true){exitCin();say('הווידאו מוכן. קול של המכשיר לא נשמר בקובץ, רק הקלטות וקולות שהוכנו בשרת.')}}
function wrapT(x,t,w){const o=[];let c='';for(const q of t.split(/\s+/)){if(c&&x.measureText(c+' '+q).width>w){o.push(c);c=q}else c=c?c+' '+q:q}o.push(c);return o}
function frame(){const v=vid,x=v.x,W=1280,Ht=800;x.drawImage(el,0,0,W,Ht);x.textAlign='center';x.direction='rtl';x.textBaseline='middle';
  if(v.k){x.fillStyle='rgba(20,30,80,.72)';x.fillRect(0,0,W,Ht);x.fillStyle='#fff';x.font='600 84px Fredoka,Assistant,Arial';x.fillText(v.k==='title'?film().t:'סוף',W/2,Ht/2,W-80);return}
  if(v.b){x.font='600 34px Fredoka,Assistant,Arial';const L0=wrapT(x,v.b.t,520),w=Math.max(...L0.map(q=>x.measureText(q).width))+52,h=L0.length*44+24,bx=Math.max(12,Math.min(W-w-12,v.b.x*W-w/2)),by=Math.max(12,v.b.y*Ht-h-26);x.fillStyle='#fff';x.beginPath();x.roundRect(bx,by,w,h,28);x.fill();x.beginPath();const px=Math.max(bx+30,Math.min(bx+w-30,v.b.x*W));x.moveTo(px-14,by+h-1);x.lineTo(px+14,by+h-1);x.lineTo(px,by+h+18);x.fill();x.fillStyle='#16214F';L0.forEach((q,i)=>x.fillText(q,bx+w/2,by+34+i*44))}
  if(v.c){x.font='600 36px Assistant,Arial';const L0=wrapT(x,v.c,W-140),h=L0.length*48+28;x.fillStyle='rgba(18,27,68,.9)';x.fillRect(0,Ht-h,W,h);x.fillStyle='#fff';L0.forEach((q,i)=>x.fillText(q,W/2,Ht-h+38+i*48))}}
/* ---------- לולאה ---------- */
function fitS(f){const b=$('.s3cv');if(!b||!el||el.parentNode!==b)return;const w=b.clientWidth,h=b.clientHeight;if(w&&h&&(f||w!==fitS.w||h!==fitS.h)){fitS.w=w;fitS.h=h;Dir.size(w,h)}}
function sloop(t){sraf=0;if(!root||!document.contains(root)){close();return}if(!U||U.view!=='edit')return;sraf=requestAnimationFrame(sloop);const dt=Math.min(.05,(t-slast)/1000||0);slast=t;if(held||thumbs.on)return;fitS();Dir.tick(dt);Dir.render();if(vid)frame()}
function stop(){AU.stop();if(ready)Dir.stop();sig++;if(sraf)cancelAnimationFrame(sraf);sraf=0;if(mic){mic.m.drop();clearTimeout(mic.t);mic=null}document.body.classList.remove('s3cinema');root&&root.classList.remove('cinema','recording');if(vid)endVid(true);if(el&&el.parentNode)el.remove()}
function close(){if(!H)return;flush();stop();root=null;H=null;U=null}
/* ---------- לחיצות ---------- */
function click(e){const b=e.target.closest('button');if(!b||!root.contains(b))return;const d=b.dataset,has=k=>k in d;
  if(U.view==='mk'){if(has('home')){home();scrollTo(0,0)}else if(d.idea){U.tp=d.idea;$('[data-mtp]').value=d.idea}else if(has('mgo')){goM();scrollTo(0,0)}return}
  if(U.view==='home'){if(has('mk'))startM();else if(d.new)create(d.new);else if(d.openf)edit(H.films.find(f=>f.id===d.openf));else if(d.playf){edit(H.films.find(f=>f.id===d.playf));play(null)}else if(d.delf){if(U.del!==d.delf){U.del=d.delf;b.textContent='בטוח? לוחצים שוב';return}const f=H.films.find(x=>x.id===d.delf);f.parts.forEach(p=>p.l.forEach(l=>l.r&&H.recDel(l.r)));H.films.splice(H.films.indexOf(f),1);H.save(H.films);U.film=null;home()}else if(d.lib){U.lib=+d.lib;const y=scrollY;home();scrollTo(0,y)}return}
  if(U.mk&&clickM(d,has,b))return;
  const f=film(),pt=part(),ask=U.ask;if(!has('make')&&!has('delsc')&&!has('ch'))U.ask='';
  if(has('home')){home();scrollTo(0,0)}else if(has('playall')||has('again'))play(has('again')?U.only:null);else if(has('playpart'))play(U.part);else if(has('exit'))exitCin();else if(has('pause')){const p=!Dir.paused;Dir.pause(p);AU.pause(p);b.textContent=p?'המשך':'השהיה'}
  else if(has('video'))video();else if(d.tog){f[d.tog]=f[d.tog]?0:1;tog();save()}else if(d.tab){U.tab=d.tab;U.open=-1;draw();if(d.tab==='script'&&b.closest('.s3pan'))root.scrollIntoView()}
  else if(d.part){U.part=+d.part;U.open=-1;draw();preview()}else if(has('addsc')){const q=f.parts[f.parts.length-1],i=f.parts.length-1;f.parts.splice(i,0,{p:q.p,t:q.t,e:'calm',l:[],txt:''});U.part=i;U.open=-1;U.info={};draw();preview()}
  else if(has('delsc')){if(ask!=='sc'+d.delsc){U.ask='sc'+d.delsc;draw();return}U.ask='';f.parts.splice(+d.delsc,1);U.part=0;U.info={};draw();preview()}else if(has('make'))make(+d.make)
  else if(d.ch){U.ask='';const i=f.cast.findIndex(c=>c.id===d.ch);U.msg='';if(i<0){if(f.cast.length>=8)U.msg='אפשר עד 8 דמויות בסרט.';else f.cast.push({id:d.ch,n:CHARS[d.ch].n,v:voxOf(d.ch)})}else if(f.cast.length===1)U.msg='צריך לפחות דמות אחת.';else{const n=f.parts.reduce((s,p)=>s+p.l.filter(l=>l.c===d.ch).length,0);if(n&&ask!==d.ch){U.ask=d.ch;U.msg=`${nm(d.ch)}: ${n===1?'שורה אחת':n+' שורות'} בתסריט. לחיצה נוספת תסיר את הדמות ואת השורות שלה.`}else{f.cast.splice(i,1);f.parts.forEach(p=>{p.l=p.l.filter(l=>l.c!==d.ch)})}}draw();preview()}
  else if(d.pl){pt.p=d.pl;draw();preview()}else if(d.open){U.open=U.open===+d.open?-1:+d.open;draw()}else if(d.add){pt.auto=0;pt.l.push(d.add==='n'?L('_n','','','','say',''):L(f.cast[0].id,CHARS[f.cast[0].id].k==='v'?'enter':'stand'));U.open=pt.l.length-1;draw();preview();$('.s3ln.open')?.scrollIntoView({block:'nearest'})}
  else if(d.mv){const j=U.open+ +d.mv;if(j<0||j>=pt.l.length)return;[pt.l[U.open],pt.l[j]]=[pt.l[j],pt.l[U.open]];U.open=j;draw();preview()}else if(has('del')){const[q]=pt.l.splice(U.open,1);if(q.r)H.recDel(q.r);U.open=-1;draw();preview()}
  else if(d.try)hear({c:d.try,x:d.try==='_n'?'פעם אחת קרה דבר מיוחד.':'שלום! אני '+nm(d.try)+'.'});else if(d.hear)hear(at(d.hear));else if(d.rec)record(d.rec);else if(d.unrec){const l=at(d.unrec);H.recDel(l.r);AU.drop(l.r);delete l.r;delete l.rf;draw()}}
function input(e){const t=e.target,d=t.dataset;if(U&&U.view==='mk'){if('mtp'in d)U.tp=t.value;else if(d.mpl)U.plan[+d.mpl]=t.value;return}if(U&&U.mk&&inputM(t,d))return;if(!U||U.view!=='edit')return;const f=film();if('title'in d)f.t=t.value||'הסרט שלי';else if(d.txt)f.parts[+d.txt].txt=t.value;else if(d.name)f.cast.find(c=>c.id===d.name).n=t.value.trim()||CHARS[d.name].n;else if(d.f==='x'){const l=part().l[U.open];l.x=t.value;part().auto=0;if(l.r){H.recDel(l.r);AU.drop(l.r);delete l.r;delete l.rf}$(`[data-s="${U.open}"]`).innerHTML=sentence(l,part())}else return;save()}
function change(e){const t=e.target,d=t.dataset;if(!U||U.view!=='edit')return;if(U.mk&&changeM(t,d))return;const pt=part();if(d.pt){pt[d.pt]=t.value;draw();preview()}else if('ph'in d){if(t.value){const l=pt.l[U.open];l.x=t.value;if(l.r){H.recDel(l.r);delete l.r}}draw()}else if(d.vx){if(d.vx==='_n')film().nv=t.value;else if(film().free)film().vs[vkey(itOf(d.vx))]=t.value;else film().cast.find(c=>c.id===d.vx).v=t.value;save();hear({c:d.vx,x:d.vx==='_n'?'פעם אחת קרה דבר מיוחד.':'שלום! אני '+nm(d.vx)+'.'})}else if(d.rf){const l=at(d.rf);l.rf=+t.value;save();hear(l)}
  else if(d.f&&d.f!=='x'){const l=pt.l[U.open];l[d.f]=t.value;pt.auto=0;fix(l,pt);const k=d.f;draw();preview();$(`.s3ln.open [data-f="${k}"]`)?.focus({preventScroll:true})}}
function key(e){keyM(e);if(e.key==='Escape'&&root&&root.classList.contains('cinema'))exitCin()}
return{open(box,host){close();root=document.createElement('div');root.className='s3';box.textContent='';box.append(root);H=host;AU.host=host;root.addEventListener('click',click);root.addEventListener('input',input);root.addEventListener('change',change);if(!open.k){document.addEventListener('keydown',key);open.k=1}
    if(host.pre){host.pre=0}start();state=null;U=null;home()},close,flush,get at(){return U},_t:{editM,startM,addM,edit,play,create,library:()=>library(),make,fromText,splitStory,Script,actsIn,video,exit:exitCin}}
})();

window.Film3D={lines(){const o={};STORIES.forEach(s=>s.parts.forEach(p=>p.l.forEach(l=>{if(l.x)o[(l.c==='_n'?'Puck':VOX[voxOf(l.c)][1])+'|'+l.x]=1})));return Object.keys(o).map(k=>k.split('|'))},au:AU,lib:{emAll,CATA,CATS,suggest,CHARS,PLACES,ACTS,ITEMS},ready:start,canvas:()=>el,studio:Studio,mount,stop,pause(p){if(state){state.pause=p;state.draw=true}},get at(){return state&&{film:state.film,scene:state.scene,done:state.done}},films:FILM3,hold(v){held=v},Dir};

})();
