# joins the toy models of the films and the escape room into ../../room3d.js (loaded only when the escape room opens)
import os
os.chdir(os.path.dirname(os.path.abspath(__file__)))
s="/* חדר הבריחה בתלת ממד. נבנה מ-src/room3d בעזרת build.py: לא עורכים כאן */\n(()=>{'use strict';\n"
for f in ('../film3d/toys.js','parts.js','theme.js','room.js'): s+=open(f,encoding='utf8').read()+"\n"
open('../../room3d.js','w',encoding='utf8').write(s+"})();\n"); print(len(s))
