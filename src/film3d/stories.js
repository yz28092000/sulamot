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
