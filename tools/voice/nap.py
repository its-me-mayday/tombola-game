# Pronuncia napoletana delle 90 figure (IPA). Le vocali finali sono mute (ə), "s" davanti a
# consonante diventa ʃ (ma non davanti a t e d), "nt/nc/mp" si sonorizzano in "nd/ng/mb".
NAP=dict(enumerate("""l iˈtaːlja|a pittʃəˈrɛllə|a ˈjattə|o ˈpworkə|a ˈmaːnə|ˈkellə ka ˈɡwardə nˈdɛrrə|o ˈvaːsə|a maˈrɔnnə|a fiʎˈʎaːtə|e faˈsuːlə
e suriˈtʃillə|o surˈdaːtə|sandanˈdɔːnjə|o mbriˈaːkə|o waʎˈʎoːnə|o ˈkuːlə|a diʒˈɡrattsjə|o ˈsanɡə|a rəˈsaːtə|a ˈfɛstə
a ˈfemmənə anˈnuːrə|o ˈpattsə|o ˈʃeːmə|e ˈɡɡwardjə|naˈtaːlə|nanniˈnɛllə|o ˈkandərə|e ˈddzittsə|o ˈpaːtə de krjaˈtuːrə|e ˈppallə do təˈnɛndə
o paˈtroːnə e ˈkaːsə|o kapiˈtoːnə|ˈlannə e ˈkristə|a ˈkaːpə|lautʃelˈluttsə|e kastaɲˈɲɛllə|o ˈmwɔːnəkə|e mmatˈtsaːtə|a ˈfuːnə nˈɡannə|a paˈpɔʃʃə
o kurˈtjellə|o kkaˈfɛ|ˈɔnna pəˈreːtə foːr o barˈkoːnə|e kkanˈdʒɛllə|o ˈviːnə ˈbbwoːnə|e dəˈnaːrə|o ˈmwortə|o ˈmwortə ka ˈparlə|o ˈpjettsə e ˈkarnə|o ˈppaːnə
o tʃarˈdiːnə|a ˈmammə|o ˈvjekkjə|o kapˈpjellə|a ˈmuːsəkə|a kaˈruːtə|o ʃkartelˈlaːtə|o pakˈkɔttə|e ˈpiːlə|o laˈmjendə
o kattʃaˈtoːrə|o ˈmwortə atˈtʃiːsə|a ˈʃpoːsə|a ʃamˈmɛrjə|o ˈkjandə|e ˈddojə dzəˈtɛllə|o ˈtɔːtənə ind a kiˈtarrə|a ˈdzuppə ˈkɔttə|ˈsottə e nˈɡoppə|o paˈlattsə
ˈlommə e ˈmmɛrdə|a məraˈviʎʎə|o ʃpiˈtaːlə|a ˈrottə|pulətʃəˈnɛllə|a funˈdaːnə|e rjavuˈlillə|a ˈbbɛllə fiʎˈʎoːlə|o marˈjwoːlə|a ˈvokkə
e ˈʃuːrə|a ˈtaːvələ mbanˈdiːtə|o maləˈtjembə|a ˈkjeːsə|ˈlaːnəmə do prjaˈtɔːrjə|a puˈteːkə|e pəˈrukkjə|e kasəkaˈvallə|a ˈvɛkkjə|a paˈuːrə""".replace('\n','|').split('|'),1))
assert len(NAP)==90
U=['','ˈuːno','ˈduːe','ˈtre','ˈkwattro','ˈtʃinɡwe','ˈsɛi','ˈsɛtte','ˈɔtto','ˈnɔːve','ˈdjɛːtʃi','ˈunditʃi','ˈdoːditʃi','ˈtreːditʃi','kwatˈtorditʃi','ˈkwinditʃi','ˈseːditʃi','ditʃasˈsɛtte','diˈtʃɔtto','ditʃanˈnɔːve']
D=['','','ˈventi','ˈtrenta','kwaˈranda','tʃinˈɡwanda','sesˈsanda','setˈtanda','otˈtanda','noˈvanda']
def num(n):
    if n<20:return U[n]
    d,u=divmod(n,10);w=D[d]  # da quaranta in su la t si addolcisce: 'quaranda'
    if not u:return w
    w=w.replace('ˈ','');return (w[:-1] if u in(1,8) else w)+U[u]
P=['siɲˈɲuːrə … ˈambo','siɲˈɲuːrə … ˈtɛrno','siɲˈɲuːrə … kwaˈtɛrna','siɲˈɲuːrə … tʃinˈɡwiːna','siɲˈɲuːrə … ˈtombola','siɲˈɲuːrə … tomboˈliːno']
V='aeiouɛɔə'
def ph(s): # lo stile di espeak: accento subito prima della vocale
    o='';h=False
    for c in s.replace(' … ',', '):
        if c=='ˈ':h=True;continue
        if h and c in V:o+='ˈ';h=False
        o+=c
    import re
    o=re.sub(r'([bcdfgɡklmnprstvzʎɲʃ])\1',r'\1ː',o)  # doppie come le vuole il modello
    return list(o)
