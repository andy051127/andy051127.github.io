# 메인 페이지 사본에 시안 코드(lab.css, lab.js)를 얹는다. 실행: python lab/gen.py
import re, os
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
s = open('index.html', encoding='utf-8').read()
s = re.sub(r'(href|src)="(?!https?:|mailto:|data:|#)(?:\./)?([^"]*)"', r'\1="../\2"', s)
s = re.sub(r'<title>.*?</title>', '<title>시안: 메인 페이지 인터랙션</title>', s)
s = s.replace('</head>', '<meta name="robots" content="noindex">\n<link rel="stylesheet" href="lab.css">\n</head>').replace('</body>', '<script src="lab.js" defer></script>\n</body>')
open('lab/index.html', 'w', encoding='utf-8').write(s)
