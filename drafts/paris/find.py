import json, sys, time, urllib.parse, urllib.request
UA={'User-Agent':'art-research-script/1.0'}
def ask(term, least):
    q={'action':'query','format':'json','generator':'search','gsrnamespace':6,'gsrlimit':15,'gsrsearch':f'{term} filew:>{least}','prop':'imageinfo','iiprop':'size|extmetadata','iiextmetadatafilter':'LicenseShortName'}
    with urllib.request.urlopen(urllib.request.Request('https://commons.wikimedia.org/w/api.php?'+urllib.parse.urlencode(q),headers=UA),timeout=30) as r: pages=json.load(r).get('query',{}).get('pages',{}).values()
    for p in sorted(pages,key=lambda p:-p['imageinfo'][0]['width']*p['imageinfo'][0]['height'])[:6]:
        i=p['imageinfo'][0]; print(f"{i['width']*i['height']/1e6:.0f} MP {i['width']}x{i['height']} {i['size']/1e6:.0f} MB {i['extmetadata'].get('LicenseShortName',{}).get('value')} {p['title'][5:]}", flush=True)
for a in sys.argv[1:]:
    t,l=a.rsplit(':',1); print('##',t)
    try: ask(t,l)
    except Exception as e: print(e)
    time.sleep(7)
