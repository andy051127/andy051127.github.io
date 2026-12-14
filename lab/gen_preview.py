# 프로젝트 미리보기 시안(A안: 펼침형). 실행: python lab/gen_preview.py
# 루트 index.html 사본에 preview.css, preview.js를 얹어 lab/preview.html을 만든다.
import re, os
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
s = open('index.html', encoding='utf-8').read()
s = re.sub(r'(href|src)="(?!https?:|mailto:|data:|#)(?:\./)?([^"]*)"', r'\1="../\2"', s)
s = re.sub(r'<title>.*?</title>', '<title>시안: 프로젝트 미리보기</title>', s)
s = s.replace('</head>', '<meta name="robots" content="noindex">\n<link rel="stylesheet" href="preview.css">\n</head>').replace('</body>', '<script src="preview.js" defer></script>\n</body>')
open('lab/preview.html', 'w', encoding='utf-8', newline='\n').write(s)
