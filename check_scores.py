"""Optional independent scoring check. Requires Python 3, NumPy and scikit-learn."""
import json
import subprocess
import numpy as np
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity

# Use the same catalog and default fit labels, then compute scores independently.
js = """
const {assess, defaults}=require('./dist/match');
const docs=require('./dist/catalog').programs.map((p)=>({...assess(p,defaults,new Date('2026-12-24T18:00:00Z')),...p})).sort((a,b)=>a.rank-b.rank);
console.log(JSON.stringify(docs));
"""
docs=json.loads(subprocess.check_output(['node','-e',js]))
stop='an and are as at be by can do does for from get how in is it me my of on or our to the up we what when where which who with you'.split()
for extra,file in [(False,'results'),(True,'expanded')]:
    with open(f'docs/{file}.json') as src:
        rows=json.load(src)['rows']
    texts=[]
    for p in docs:
        parts=[p[k] for k in ('name','org','type','why','about','award','fit')]
        if extra:
            parts.extend([p['unit'],p.get('timing',''),*p['checks'],p['next']])
        texts.append(' '.join(parts).lower())
    queries=[r['query'].lower() for r in rows]
    scores=[np.array([[int(q in t) for t in texts] for q in queries])]
    for binary in [True,False]:
        v=TfidfVectorizer(token_pattern='[a-z0-9]{2,}', stop_words=stop, use_idf=not binary,
                          binary=binary,norm=None if binary else 'l2')
        d=v.fit_transform(texts)
        q=v.transform(queries)
        scores.append((q@d.T).toarray() if binary else cosine_similarity(q,d))
    for i,r in enumerate(rows):
        target=next(j for j,p in enumerate(docs) if p['id']==r['id'])
        for j,score in enumerate(scores):
            order=np.argsort(-score[i],kind='stable').tolist()
            rank=order.index(target)+1 if score[i,target]>0 else 0
            if rank!=r['ranks'][j]:
                raise ValueError((file,r['query'],j,rank,r['ranks'][j]))
    print(file, len(rows)*3, 'target ranks verified')
