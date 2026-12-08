"""Walidacja JSON-LD ze strony względem słownika schema.org (typy i własności z domenami).
Użycie: python3 scripts/waliduj-jsonld.py schemaorg-current-https.jsonld http://127.0.0.1:3083 / /faq
Słownik: https://schema.org/version/latest/schemaorg-current-https.jsonld"""
import json,re,sys,urllib.request
vocab=json.load(open(sys.argv[1]))["@graph"]
types={}; props={}
def ids(x):
    if x is None: return []
    return [i["@id"] for i in (x if isinstance(x,list) else [x])]
for n in vocab:
    t=n.get("@type"); t=t if isinstance(t,list) else [t]
    i=n["@id"].replace("schema:","")
    if "rdfs:Class" in t: types[i]=[s.replace("schema:","") for s in ids(n.get("rdfs:subClassOf"))]
    if "rdf:Property" in t: props[i]=[d.replace("schema:","") for d in ids(n.get("schema:domainIncludes"))]
def anc(t,seen=None):
    seen=seen or set()
    if t in seen: return seen
    seen.add(t)
    for p in types.get(t,[]): anc(p,seen)
    return seen
errs=[];count=0
def check(node,path):
    global count
    if isinstance(node,list):
        for i,x in enumerate(node): check(x,path)
        return
    if not isinstance(node,dict): return
    t=node.get("@type")
    tl=t if isinstance(t,list) else ([t] if t else [])
    for x in tl:
        if x not in types: errs.append(f"{path}: nieznany typ {x}")
    allowed=set()
    for x in tl: allowed|=anc(x)
    if tl: count+=1
    for k,v in node.items():
        if k.startswith("@"): 
            continue
        if tl:
            if k not in props: errs.append(f"{path}: nieznana własność {k}")
            elif not (set(props[k])&allowed): errs.append(f"{path}: {k} nie pasuje do {tl} (domena {props[k][:4]})")
        check(v,path+"."+k)
base=sys.argv[2]
for p in sys.argv[3:]:
    h=urllib.request.urlopen(base+p).read().decode()
    blocks=re.findall(r'<script type="application/ld\+json">(.*?)</script>',h,re.S)
    for i,b in enumerate(blocks):
        d=json.loads(b.replace("\\u003c","<"))
        assert d.get("@context")=="https://schema.org"
        check(d.get("@graph",d),f"{p}#{i}")
    print(p,len(blocks),"bloków JSON-LD sparsowanych")
print("węzłów z typem:",count,"błędów:",len(errs))
for e in errs: print(" -",e)
