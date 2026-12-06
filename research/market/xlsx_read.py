import re, html, sys
def strings():
    try: x=open('xl/sharedStrings.xml').read()
    except FileNotFoundError: return []
    return [html.unescape(re.sub(r'<[^>]+>','',t)) for t in re.findall(r'<si>(.*?)</si>',x,re.S)]
def sheet_file(name):
    wb=open('xl/workbook.xml').read(); rels=open('xl/_rels/workbook.xml.rels').read()
    rid=re.search(r'<sheet name="%s" sheetId="\d+" r:id="([^"]+)"'%re.escape(name),wb) or re.search(r'<sheet name="%s"[^>]*r:id="([^"]+)"'%re.escape(name),wb)
    tgt=re.search(r'Id="%s"[^>]*Target="([^"]+)"'%rid.group(1),rels) or re.search(r'Target="([^"]+)"[^>]*Id="%s"'%rid.group(1),rels)
    return 'xl/'+tgt.group(1).lstrip('/').replace('xl/','')
def rows(name):
    ss=strings(); x=open(sheet_file(name)).read(); out=[]
    for r in re.findall(r'<row[^>]*>(.*?)</row>',x,re.S):
        vals={}
        for col,attrs,body in re.findall(r'<c r="([A-Z]+)\d+"([^>]*?)(?:/>|>(.*?)</c>)',r,re.S):
            v=re.search(r'<v>([^<]*)</v>',body or ''); t=re.search(r'<t[^>]*>([^<]*)</t>',body or '')
            val = ss[int(v.group(1))] if 't="s"' in attrs and v else (v.group(1) if v else (html.unescape(t.group(1)) if t else ''))
            vals[col]=val
        out.append(vals)
    return out
