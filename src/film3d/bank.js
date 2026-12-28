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
  dog:{n:'הכלב',k:'a',s:1,fur:'#c98a4b',fur2:'#fff3e0',ear:'flop'},
  cat:{n:'החתול',k:'a',s:.8,fur:'#f29a3f',fur2:'#fff6e8',ear:'up'},
  car:{n:'המכונית',k:'v',f:1,col:'#2f7fe0'},
  bus:{n:'האוטובוס',k:'v',col:'#2fa566'},
  fire:{n:'הכבאית',k:'v',f:1,col:'#d8352c'},
  tractor:{n:'הטרקטור',k:'v',col:'#f2a81d'}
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
  field:{n:'הגינה',out:1,spots:{}},
  yard:{n:'החצר',out:1,spots:{}},
  schoolst:{n:'הרחוב',out:1,spots:{}},
  forest:{n:'היער',in:'ביער',out:1,spots:{tree:{n:'העץ',x:2.6,z:-2.7,c:1.95},tent:{n:'האוהל',x:-2.6,z:-2.6},rock:{n:'הסלע',x:-.2,z:-.8,s:.5}}}
};
const ITEMS={ball:1,book:1,key:1,basket:1,flower:1,gift:1,pencil:1,apple:1,letter:1,cake:1,umbrella:1,bucket:1,hammer:1,rope:1,phone:1,can:1,shirt:1,strawhat:1,chain:1};
