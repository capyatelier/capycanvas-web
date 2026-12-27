import json, sys, urllib.parse, urllib.request
UA = {'User-Agent': 'art-research-script/1.0'}
def ask(term, least):
    q = {'action': 'query', 'format': 'json', 'generator': 'search', 'gsrnamespace': 6, 'gsrlimit': 20,
         'gsrsearch': f'{term} filew:>{least}', 'prop': 'imageinfo', 'iiprop': 'size|extmetadata|url', 'iiextmetadatafilter': 'LicenseShortName|Artist'}
    with urllib.request.urlopen(urllib.request.Request('https://commons.wikimedia.org/w/api.php?' + urllib.parse.urlencode(q), headers=UA), timeout=40) as r:
        pages = json.load(r).get('query', {}).get('pages', {}).values()
    for p in sorted(pages, key=lambda p: -p['imageinfo'][0]['width'] * p['imageinfo'][0]['height'])[:7]:
        i = p['imageinfo'][0]
        print(f"{i['width']*i['height']/1e6:6.0f} MP {i['width']}x{i['height']} {i['size']/1e6:5.0f} MB  {i['extmetadata'].get('LicenseShortName',{}).get('value')}  {p['title'][5:110]}")
for term in sys.argv[1:]:
    print('##', term)
    try: ask(term, 14000)
    except Exception as e: print('failed', e)
