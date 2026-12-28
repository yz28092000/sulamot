# joins the parts into ../../film3d.js (loaded by the film game only)
import os
os.chdir(os.path.dirname(os.path.abspath(__file__)))
s="/* הסרטים בתלת ממד. נבנה מ-src/film3d בעזרת build.py: לא עורכים כאן */\n(()=>{'use strict';\n"
for f in ('bank','emoji','toys','props','lib3','engine','films','api','stories','voice','script','studio','end'): s+=open(f+'.js',encoding='utf8').read()+"\n"
s=s.replace('/*@maker*/',open('maker.js',encoding='utf8').read())
open('../../film3d.js','w',encoding='utf8').write(s+"})();\n"); print(len(s))
