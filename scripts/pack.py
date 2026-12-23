import csv, json, re, os
SP=os.path.dirname(os.path.abspath(__file__))
DATA=os.path.join(os.path.dirname(SP),'data')
comp=list(csv.DictReader(open(f'{DATA}/comedk_r4_comparison.csv')))
vac=list(csv.DictReader(open(f'{DATA}/vacant_2026.csv')))
vmap={(r['college_code'],r['branch_code']):int(r['vacant']) for r in vac if r['vacant']}

BR={'CS':'CSE','IS':'ISE','EC':'ECE','AI':'AI & ML','CI':'CSE (AI & ML)','CD':'CSE (Data Science)',
 'CY':'CSE (Cyber Security)','AD':'AI & Data Science','EE':'EEE','ME':'Mechanical','CV':'Civil','BT':'Biotechnology',
 'IC':'Instrumentation','CB':'CSE (Business Systems)','AS':'Aerospace','AE':'Aeronautical','MT':'Mechatronics',
 'RI':'Robotics & AI','BM':'Biomedical','IE':'Industrial','CH':'Chemical','EI':'Electronics & Instr.',
 'ET':'Electronics & Telecom','MD':'Medical Electronics','AU':'Automobile','SE':'Silk Technology','TX':'Textile',
 'PL':'Polymer Science','CF':'Construction Tech','EN':'Environmental','MR':'Marine','MI':'Mining','AR':'Architecture',
 'AG':'Agricultural','CO':'Computer Engineering','BD':'CSE (Blockchain)','DS':'Data Science','IT':'Information Technology',
 'AIF':'CSE (AI & Future Tech)','AL':'Agricultural','AVE':'Automotive','CA':'CSE (AI)','CBD':'CST (Big Data)','CCC':'CSE (Cloud Computing)','CE':'Computer Engineering','CIT':'CS & Information Tech','CSB':'CSE (Blockchain)','CSD':'CST (DevOps)','DE':'Design Engineering','ECE':'Electrical & Computer','ED':'ECE (VLSI Design)','EES':'Electronics (VLSI & Embedded)','FSD':'CSE (Full Stack Dev)','IM':'Industrial Engg & Mgmt','INT':'Information Technology','IST':'Information Science & Tech','QC':'Quantum Computing','ROB':'Robotics','SPE':'CSE (Software Product Engg)','UE':'Electronics & Computer','VL':'Electronics (VLSI Design)'}
CITY={'Bangalore':'Bengaluru','Bangalore Rural':'Bengaluru Rural','Tumkur':'Tumakuru','Mysore':'Mysuru',
      'Belgaum':'Belagavi','Hubli':'Hubballi','Mangalore':'Mangaluru','Bijapur':'Vijayapura','Shimoga':'Shivamogga'}
KNOWN=['Bengaluru','Bengaluru Rural','Mysuru','Tumakuru','Mangaluru','Belagavi','Hubballi','Davangere','Dharwad',
 'Hassan','Shivamogga','Mandya','Chikkamagaluru','Bagalkote','Vijayapura','Ballari','Kalaburagi','Udupi','Kolar','Chitradurga','Haveri','Koppal','Raichur','Bidar','Gadag','Yadgir','Chamarajanagar','Ramanagara','Dakshina Kannada','Uttara Kannada','Karwar','Puttur','Moodbidri','Nitte','Karkala']

def split(n):
    n=re.sub(r'\s+',' ',n).strip()
    parts=[p.strip(' -,') for p in n.split(',')]
    city=''
    if len(parts)>1:
        last=parts[-1].strip()
        city=CITY.get(last,last)
        if city in KNOWN or city.endswith('Rural'): parts=parts[:-1]
        else: city=''
    head=', '.join(parts)
    head=re.sub(r'\s*[-–]\s*(?:[A-Z0-9][^-–]{0,40})$','',head).strip(' -,')
    head=re.sub(r'\s*\((?:Mysore Road|Autonomous)\)\s*$','',head).strip(' -,')
    return head or n, city or 'Karnataka'

TIDY=[(r'^R V College of Engineering.*','RV College of Engineering'),
 (r'^M\.S\. Ramaiah Institute of Technology.*','MS Ramaiah Institute of Technology'),
 (r'^BMS College of Engineering.*','BMS College of Engineering'),
 (r'^Dayananda Sagar College of Engineering.*','Dayananda Sagar College of Engineering'),
 (r'^B\.M\.S\. Institute.*|^BMS Institute of Technology.*','BMS Institute of Technology & Mgmt'),
 (r'^Sir M\.?\s?Visvesvaraya Institute of Technology.*','Sir M Visvesvaraya Institute of Technology'),
 (r'^Nitte Meenakshi Institute of Technology.*','Nitte Meenakshi Institute of Technology'),
 (r'^New Horizon College of Engineering.*','New Horizon College of Engineering'),
 (r'^RNS Institute of Technology.*','RNS Institute of Technology'),
 (r'^CMR Institute of Technology.*','CMR Institute of Technology'),
 (r'^JSS Science and Technology University.*','JSS Science & Technology University'),
 (r'^Siddaganga Institute of Technology.*','Siddaganga Institute of Technology'),
 (r'^Bangalore Institute of Technology.*','Bangalore Institute of Technology'),
 (r'^R V Institute of Technology and Management.*','RV Institute of Technology & Management'),
 (r'^The National Institute of Engineering.*North.*','NIE North Campus'),
 (r'^The National Institute of Engineering.*','The National Institute of Engineering'),
 (r'^Sri Jayachamarajendra College of Engineering.*','Sri Jayachamarajendra College of Engg'),
 (r'^Acharya Institute of Technology.*','Acharya Institute of Technology'),
 (r'^B\.N\.M\. Institute of Technology.*|^BNM Institute.*','BNM Institute of Technology'),
 (r'^Cambridge Institute of Technology North Campus.*','Cambridge Institute of Technology — North Campus'),
 (r'^Cambridge Institute of Technology.*','Cambridge Institute of Technology'),
 (r'^Alliance College of Engineering and Design.*','Alliance University — Engineering & Design'),
 (r'^M S Ramaiah University.*','MS Ramaiah University of Applied Sciences'),
 (r'^Dayananda Sagar University.*','Dayananda Sagar University'),
 (r'^Presidency University.*','Presidency University'),
 (r'^Reva University.*|^REVA University.*','REVA University')]
def tidy(n):
    for p,s in TIDY:
        if re.match(p,n,re.I): return s
    return n

rows=[]
for r in comp:
    if not r['rank_2026']: continue
    name,city=split(r['college_name']); name=tidy(name)
    b=BR.get(r['branch_code']) or re.sub(r'\s*Engineering$','',r['branch_name'])
    rows.append({'c':name,'t':city,'b':b,'r26':int(r['rank_2026']),
                 'r25':int(r['rank_2025']) if r['rank_2025'] else 0,
                 'v':vmap.get((r['college_code'],r['branch_code']),0)})
rows.sort(key=lambda x:x['r26'])
C=sorted({r['c'] for r in rows}); B=sorted({r['b'] for r in rows}); T=sorted({r['t'] for r in rows})
ci={v:i for i,v in enumerate(C)}; bi={v:i for i,v in enumerate(B)}; ti={v:i for i,v in enumerate(T)}
blob={'C':C,'B':B,'T':T,'R':[[ci[r['c']],bi[r['b']],ti[r['t']],r['r26'],r['r25'],r['v']] for r in rows]}
s=json.dumps(blob,separators=(',',':'))
open(f'{SP}/packed.json','w').write(s)
print('size',len(s),'| rows',len(rows),'| colleges',len(C),'| branches',len(B),'| cities',len(T))
print(T)
# top movers both years
both=[r for r in rows if r['r25']]
mv=sorted(both,key=lambda r:(r['r26']-r['r25']))
print('\nTIGHTENED MOST (rank fell = harder):')
for r in mv[:8]: print(f"  {r['c'][:44]:<44} {r['b'][:20]:<20} {r['r25']:>7} -> {r['r26']:>7}  {r['r26']-r['r25']:+}")
print('\nEASED MOST:')
for r in mv[-6:]: print(f"  {r['c'][:44]:<44} {r['b'][:20]:<20} {r['r25']:>7} -> {r['r26']:>7}  {r['r26']-r['r25']:+}")
