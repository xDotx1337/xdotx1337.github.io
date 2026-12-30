// The wiring jobs. Terminal numbers come from the makers' sheets listed in `doc`; where a job stands for many models, the text says so.
const jT={hp:{1:['t',.25],N:['t',.75],2:['b',.25],N2:['b',.75,'N']},p2:{1:['t',.25],3:['t',.75],2:['b',.25],4:['b',.75]},con:{1:['t',.17],A1:['t',.5,'A1',1],3:['t',.83],2:['b',.17],A2:['b',.5,'A2',1],4:['b',.83]}};
// closed unless the lever is down (S.off) or it has tripped (S.trip)
const jUp=(S,id)=>!(S.off?.[id]||S.trip?.includes(id)||S.pw===0&&0);
const jB=(id,code,big,it,en,x={})=>{const o=qdC(code),two=/^(MYN2|CDA2\d\dSC)/.test(code),k=two?['1','2','3','4']:['1','2','N','N2'];return{id,o:o?.name,m:qdMod(o),din:1,lever:1,big,n:{it,en},terms:two?jT.p2:jT.hp,on:S=>jUp(S,id),sw:S=>[[id+'.'+k[0],id+'.'+k[1],jUp(S,id)],[id+'.'+k[2],id+'.'+k[3],jUp(S,id)]],...x}};
const jD=(id,code,big,it,en,terms,x={})=>{const o=qdC(code)||MK.find(q=>q.name==code);return{id,o:o?.name,m:o&&CAT[o.cat][3]=='quad'?qdMod(o):2,din:1,big,n:{it,en},terms,...x,...(o?.dims?.[0]?{mm:o.dims[0]}:{})}};
const jX=(id,kind,it,en,terms,x={})=>({id,kind,n:{it,en},terms:terms.map(t=>Array.isArray(t)?t:[t]),...x});
const jIn=(it='Dal generale',en='From the main switch',terms=['L','N','PE'])=>jX('in','sup',it,en,terms,{at:'t'});
const jW=s=>s.trim().split('\n').map(l=>{const[ab,k,mm]=l.trim().split(/\s+/),[a,b]=ab.split('>');return{a,b,k,mm:mm&&mm!='-'?mm:''}});
const jSafe=[{t:['Abbassa il generale e bloccalo, perché nessuno lo rialzi mentre lavori.','Lower the main switch and lock it, so nobody lifts it while you work.'],s:1},{t:['Prova il tester su un punto in tensione, poi controlla che qui non ci sia più: tra fase e neutro, tra fase e terra, tra neutro e terra.','Try the tester on a live point, then check there is nothing left here: live to neutral, live to earth, neutral to earth.'],s:1}];
const jQ=(it,en,w)=>({t:[it,en],w});
const JOBS=()=>{if(JOBS.l)return JOBS.l;const heat=S=>[['heater','heater.L','heater.N']];
const L=[
{id:'line',g:'q',n:['Aggiungere una linea prese','Add a socket line'],q:['Una linea nuova, con il suo interruttore, senza toccare le altre.','A new line with its own breaker, without touching the others.'],prods:['MYN516'],
parts:[jB('rcd','CDA240H','40 A','Salvavita','RCD'),jB('mcb','MYN516','C16','Linea nuova','New line')],ext:[jIn(),jX('socket','socket','Presa','Socket',['L','PE','N'])],
w:`in.L>rcd.1 L 6
in.N>rcd.N N 6
rcd.2>mcb.1 L 4
rcd.N2>mcb.N N 4
mcb.2>socket.L L 2,5
mcb.N2>socket.N N 2,5
in.PE>pe.bar PE 6
socket.PE>pe.bar PE 2,5`,
st:[jQ('Aggancia il C16 a destra del salvavita che lo deve proteggere.','Clip the C16 to the right of the RCD that must protect it.',[]),jQ('Fase e neutro escono dal salvavita ed entrano nel C16. Il neutro deve essere quello dello stesso salvavita.','Live and neutral leave the RCD and enter the C16. The neutral must come from the same RCD.',[2,3]),jQ('Dal C16 parte il cavo della linea: marrone sulla fase, blu sul neutro.','The line’s cable starts at the C16: brown on live, blue on neutral.',[4,5]),jQ('Il giallo-verde va alla barretta di terra e al foro centrale della presa.','Yellow-green goes to the earth bar and to the centre of the socket.',[6,7]),jQ('Fase e neutro dal generale erano già qui: controlla solo le viti.','Live and neutral from the main switch were already here: just check the screws.',[0,1])],
load:S=>[['socket','socket.L','socket.N',!S.trip]],acts:[['leak',['L’apparecchio disperde','The appliance leaks'],S=>({trip:['rcd']})],['short',['Corto nella presa','Short in the socket'],S=>({trip:['mcb']})]],
say:S=>S.trip?.includes('rcd')?['Una parte della corrente torna dalla terra: il salvavita la vede e stacca.','Part of the current returns through earth: the RCD sees it and cuts off.']:S.trip?['Troppa corrente tutta insieme: il C16 stacca prima che il cavo si scaldi.','Too much current at once: the C16 cuts off before the cable heats up.']:['La corrente arriva dalla fase, attraversa l’apparecchio e torna dal neutro.','Current arrives on live, goes through the appliance and returns on neutral.'],
err:['Prendere la fase da un salvavita e il neutro da un altro: scattano tutti e due appena accendi.','Taking live from one RCD and neutral from another: both trip as soon as you switch on.'],doc:[['Hager MYN516','https://hager.com/it/catalogo/prodotti/myn516'],['Hager CDA','https://assets.hager.com/step-content/P/HA_39282898/Document/std.lang.all/ID1_ID_6LE009043AA.pdf']]},
{id:'split',g:'q',n:['Dividere il salvavita in due','Split the RCD in two'],q:['Un guasto spegne mezza casa, non tutta.','A fault darkens half the home, not all of it.'],prods:['CDA240H','CDF540D'],gap:22,
parts:[jB('r1','CDA240H','40 A','Salvavita 1, tipo A','RCD 1, type A'),jB('a1','MYN510','C10','Luci','Lights'),jB('r2','CDF540D','40 A','Salvavita 2, tipo F','RCD 2, type F'),jB('b1','MYN516','C16','Lavatrice','Washer')],
ext:[jIn(),jX('lamp','lamp','Luci','Lights',['L','N','PE']),jX('washer','washer','Lavatrice','Washing machine',['L','N','PE'])],
w:`in.L>r1.1 L 6
in.N>r1.N N 6
r1.1>r2.1 L 6
r1.N>r2.N N 6
r1.2>a1.1 L 4
r1.N2>a1.N N 4
r2.2>b1.1 L 4
r2.N2>b1.N N 4
a1.2>lamp.L L 1,5
a1.N2>lamp.N N 1,5
b1.2>washer.L L 2,5
b1.N2>washer.N N 2,5
in.PE>pe.bar PE 6
lamp.PE>pe.bar PE 1,5
washer.PE>pe.bar PE 2,5`,
st:[jQ('Decidi chi va con chi: luci e centralina da una parte, lavatrice e clima dall’altra.','Decide who goes with whom: lights and hub on one side, washer and air con on the other.',[]),jQ('Fase e neutro dal generale al primo salvavita.','Live and neutral from the main switch to the first RCD.',[0,1]),jQ('Un ponte porta la stessa alimentazione all’ingresso del secondo.','A jumper brings the same supply to the input of the second.',[2,3]),jQ('Dall’uscita del primo si alimentano solo le sue linee.','The first one’s output feeds only its own lines.',[4,5,8,9]),jQ('Dall’uscita del secondo si alimentano solo le altre. I due neutri di uscita non si toccano mai.','The second one’s output feeds only the others. The two output neutrals never meet.',[6,7,10,11]),jQ('Le terre invece si uniscono tutte sulla barretta.','Earths, on the other hand, all join on the bar.',[12,13,14])],
load:S=>[['lamp','lamp.L','lamp.N'],['washer','washer.L','washer.N']],acts:[['leak',['La lavatrice disperde','The washer leaks'],S=>({trip:['r2']})],['leak2',['Dispersione nelle luci','Leak in the lights'],S=>({trip:['r1']})]],
say:S=>S.trip?.includes('r2')?['Scatta solo il salvavita 2: le luci restano accese.','Only RCD 2 trips: the lights stay on.']:S.trip?['Scatta solo il salvavita 1: frigo e lavatrice continuano.','Only RCD 1 trips: fridge and washer carry on.']:['Ogni salvavita controlla solo le sue linee.','Each RCD watches only its own lines.'],
err:['Unire i neutri delle due metà su un solo morsetto.','Joining the neutrals of the two halves on one terminal.'],doc:[['Hager CDA','https://assets.hager.com/step-content/P/HA_39282898/Document/std.lang.all/ID1_ID_6LE009043AA.pdf'],['Hager CDF','https://assets.hager.com/step-content/P/HA_39282847/Document/std.lang.all/ID1_ID_6LE002679AC.pdf']]},
{id:'spd',g:'q',n:['Mettere lo scaricatore','Fit the surge arrester'],q:['Il colpo del fulmine va a terra, non nella centralina.','The lightning surge goes to earth, not into the hub.'],prods:['SPB715D'],
parts:[jB('main','MYN232','C32','Generale','Main switch'),jD('spd','SPB715D','SPD','Scaricatore','Surge arrester',{N:['t',.2],L:['t',.42],PE:['b',.75,'⏚']},{st:S=>({alarm:S.bad?1:0})}),jB('rcd','CDA240H','40 A','Salvavita','RCD')],
ext:[jIn('Dal contatore','From the meter'),jX('pi','pi','Centralina','Hub',['L','N','PE'],{o:'Raspberry Pi 5 G3n'})],
w:`in.L>main.1 L 10
in.N>main.3 N 10
main.2>spd.L L 6
main.4>spd.N N 6
spd.PE>pe.bar PE 6
main.2>rcd.1 L 6
main.4>rcd.N N 6
rcd.2>pi.L L 1,5
rcd.N2>pi.N N 1,5
in.PE>pe.bar PE 10
pi.PE>pe.bar PE 1,5`,
st:[jQ('Scegli il posto subito dopo il generale, vicino alla barretta di terra.','Pick the place right after the main switch, close to the earth bar.',[]),jQ('Il generale c’è già: riceve i due fili dal contatore.','The main switch is already there: it takes the two wires from the meter.',[0,1]),jQ('Dal generale due fili corti salgono allo scaricatore. Attento: qui il neutro è a sinistra e la fase a destra.','From the main switch two short wires go up to the arrester. Careful: here neutral is on the left and live on the right.',[2,3]),jQ('Il morsetto in basso va alla terra con il filo più corto possibile: tutto insieme, sopra e sotto, al massimo mezzo metro.','The bottom terminal goes to earth with the shortest wire possible: above and below together, half a metre at most.',[4,9]),jQ('Le linee di casa proseguono dal generale verso i salvavita, come prima.','The home’s lines go on from the main switch to the RCDs, as before.',[5,6,7,8,10])],
load:S=>[['pi','pi.L','pi.N']],acts:[['surge',['Fulmine sulla linea','Lightning on the grid'],S=>({hit:1})],['bad',['Dopo molti colpi','After many surges'],S=>({bad:1})]],
fx:S=>S.hit?[0,2,4]:null,auto:{surge:2600},say:S=>S.hit?['Per un istante lo scaricatore apre la strada verso la terra. La centralina non sente niente.','For an instant the arrester opens a path to earth. The hub feels nothing.']:S.bad?['La spia è rossa: non protegge più. L’apparecchio va sostituito.','The light is red: it no longer protects. The device must be replaced.']:['Sta in parallelo: di solito non ci passa corrente. La spia verde dice che è pronto.','It sits in parallel: normally no current flows. The green light says it is ready.'],
err:['Fili lunghi e arrotolati: il colpo preferisce passare dai tuoi apparecchi.','Long, coiled wires: the surge prefers your devices.'],doc:[['Hager SPB715D','https://assets.hager.com/step-content/P/HA_39281371/Document/std.lang.all/6LE008964A.A_SPB715D-SPB815D_SURGE-ARRESTER-WITH-BACK-UP-FU.pdf']],tq:'1,8'},
{id:'meter',g:'q',n:['Misurare tutta la casa','Meter the whole home'],q:['La centralina legge i watt ogni secondo, senza Wi-Fi.','The hub reads the watts every second, with no Wi-Fi.'],prods:['ECR140D','ECR180D','ECM140D','ECP140D'],
parts:[jB('main','MYN232','C32','Generale','Main switch'),jD('met','ECR140D','kWh','Contatore Modbus','Modbus meter',{1:['t',.17],3:['t',.83],2:['b',.11],4:['b',.89],6:['b',.37,'6',1],8:['b',.63,'8',1]},{mm:36,st:S=>({w:1})}),jB('rcd','CDA240H','40 A','Salvavita','RCD')],
ext:[jIn('Dal contatore','From the utility meter'),jX('pi','pi','Raspberry Pi con adattatore RS-485','Raspberry Pi with RS-485 adapter',[['A','−'],['B','+']],{o:'Raspberry Pi 5 G3n'}),jX('home','rcds','Le linee di casa','The home’s lines',['L','N'])],
w:`in.L>main.1 L 10
in.N>main.3 N 10
main.2>met.2 L 6
met.4>rcd.1 L 6
main.4>met.1 N 6
met.3>rcd.N N 6
rcd.2>home.L L 6
rcd.N2>home.N N 6
met.6>pi.A BUS 0,5
met.8>pi.B BUS 0,5
in.PE>pe.bar PE 10`,
st:[jQ('Il contatore entra tra il generale e i salvavita, così vede tutto.','The meter goes between the main switch and the RCDs, so it sees everything.',[0,1,10]),jQ('La fase entra dal morsetto 2 ed esce dal 4: sono tutti e due in basso, con una freccia disegnata.','Live goes in at terminal 2 and out at 4: both are at the bottom, with an arrow drawn.',[2,3]),jQ('Il neutro va in alto: morsetti 1 e 3.','Neutral goes at the top: terminals 1 and 3.',[4,5]),jQ('Un cavetto dati a due fili va dai morsetti 6 e 8 alla centralina. Tienilo lontano dai cavi a 230 V.','A thin two-wire data cable goes from terminals 6 and 8 to the hub. Keep it away from the 230 V cables.',[8,9]),jQ('Dopo il salvavita la casa continua come prima.','After the RCD the home goes on as before.',[6,7])],
c:S=>[['met.2','met.4',1],['met.1','met.3',1]],load:S=>[['home','home.L','home.N'],['pi','pi.A','pi.B',1,['met.6','met.8','home']]],acts:[['more',['Accendi il forno','Turn on the oven'],S=>({w:1})]],
say:S=>S.w?['Sul telefono: 2.850 W. La centralina può staccare un carico prima che salti il contatore.','On the phone: 2,850 W. The hub can drop a load before the supply cuts off.']:['Sul telefono: 340 W, cioè frigo, router e qualche luce.','On the phone: 340 W, that is fridge, router and a few lights.'],
err:['Invertire 2 e 4: il contatore segna l’energia al contrario, come se la vendessi.','Swapping 2 and 4: the meter counts energy backwards, as if you were selling it.'],doc:[['Hager ECR140D','https://assets.hager.com/step-content/P/HA_46358230/Document/std.lang.all/6LE005488B_Inst_ECR140D_FR_IT.pdf']],tq:'1'},
{id:'boil',g:'q',n:['Scaldabagno con contattore','Water heater with a contactor'],q:['Un relè piccolo comanda un carico grande.','A small relay drives a large load.'],prods:['ERC225','ESC225','ESC226','ESC240'],
parts:[jB('mcb','MYN516','C16','Scaldabagno','Water heater'),jD('con','ERC225','25 A','Contattore','Contactor',jT.con,{st:S=>({on:S.go?1:0})})],
ext:[jIn('Dal salvavita','From the RCD'),jX('rel','relay','Relè smart','Smart relay',[['I'],['O']],{on:S=>S.go}),jX('heater','heater','Scaldabagno','Water heater',['L','N','PE'])],
w:`in.L>mcb.1 L 4
in.N>mcb.N N 4
mcb.2>con.1 L 2,5
mcb.N2>con.3 N 2,5
con.2>heater.L SL 2,5
con.4>heater.N N 2,5
mcb.2>rel.I L 1,5
rel.O>con.A1 SL 1,5
mcb.N2>con.A2 N 1,5
in.PE>pe.bar PE 4
heater.PE>pe.bar PE 2,5`,
st:[jQ('La linea dello scaldabagno ha il suo C16.','The water heater line has its own C16.',[0,1]),jQ('Fase e neutro entrano nel contattore da 1 e 3.','Live and neutral enter the contactor at 1 and 3.',[2,3]),jQ('Escono da 2 e 4 e vanno allo scaldabagno.','They leave at 2 and 4 and go to the water heater.',[4,5]),jQ('Il relè smart dà la fase alla bobina, morsetto A1. Attraverso di lui passa pochissima corrente.','The smart relay gives live to the coil, terminal A1. Hardly any current goes through it.',[6,7]),jQ('L’altro capo della bobina, A2, va al neutro.','The other end of the coil, A2, goes to neutral.',[8]),jQ('La terra non passa dal contattore: va dritta allo scaldabagno.','Earth does not go through the contactor: it runs straight to the water heater.',[9,10])],
c:S=>[['rel.I','rel.O',S.go],['con.1','con.2',S.go],['con.3','con.4',S.go]],load:S=>[['coil','con.A1','con.A2'],['heater','heater.L','heater.N']],acts:[['go',['Chiudi il relè smart','Close the smart relay'],S=>({go:1})]],
say:S=>S.go?['Il relè dà tensione alla bobina, la bobina chiude i contatti, lo scaldabagno scalda.','The relay powers the coil, the coil closes the contacts, the water heater heats.']:['Contatti aperti: allo scaldabagno non arriva corrente.','Contacts open: no current reaches the water heater.'],s0:{go:1},
err:['Attaccare lo scaldabagno direttamente al relè piccolo: i contatti si incollano.','Wiring the water heater straight to the small relay: its contacts weld shut.'],doc:[['Hager, contattori','https://assets.hager.com/step-content/P/HA_22829075/Document/std.lang.all/CONTACTORS.pdf']],tq:'1,2'},
{id:'boil2',g:'q',n:['Scaldabagno con contattore smart','Water heater with a smart contactor'],q:['Un solo pezzo: comando, misura e radio insieme.','One single part: control, metering and radio together.'],prods:['FC80CC'],
parts:[jB('mcb','MYN516','C16','Scaldabagno','Water heater'),jD('fc','FC80CC','20 A','Contattore smart','Smart contactor',{C1:['t',.2],C2:['t',.8],LOAD:['b',.5,'Load',1],N:['b',.17],L:['b',.83]},{mm:40,st:S=>({on:S.go?1:0})})],
ext:[jIn('Dal salvavita','From the RCD'),jX('heater','heater','Scaldabagno','Water heater',['L','N','PE'])],
w:`in.L>mcb.1 L 4
in.N>mcb.N N 4
mcb.N2>fc.N N 2,5
mcb.2>fc.L L 2,5
fc.LOAD>heater.L SL 2,5
mcb.N2>heater.N N 2,5
in.PE>pe.bar PE 4
heater.PE>pe.bar PE 2,5`,
st:[jQ('Prima un interruttore: il produttore chiede al massimo 20 A.','First a breaker: the maker asks for 20 A at most.',[0,1]),jQ('Neutro e fase entrano in basso, su N e L.','Neutral and live enter at the bottom, on N and L.',[2,3]),jQ('Il morsetto Load, appena sopra, manda la fase allo scaldabagno. Il neutro ci va diretto.','The Load terminal, just above, sends live to the water heater. Neutral goes there directly.',[4,5]),jQ('La terra va dritta allo scaldabagno. C1 e C2 restano liberi: servono solo a un interruttore in più.','Earth goes straight to the water heater. C1 and C2 stay empty: they are only for an extra switch.',[6,7])],
c:S=>[['fc.L','fc.LOAD',S.go]],load:S=>[['fc','fc.L','fc.N'],['heater','heater.L','heater.N']],s0:{go:1},acts:[['go',['Accendi dal telefono','Turn on from the phone'],S=>({go:1})]],say:S=>S.go?['Acceso. Nell’app vedi anche quanto consuma.','On. The app also shows how much it draws.']:['Spento dal telefono. Il tasto sul frontale funziona sempre.','Off from the phone. The button on the front always works.'],
err:['Portare 230 V tra C1 e C2: sono per un contatto, non per l’alimentazione.','Putting 230 V across C1 and C2: they are for a contact, not for power.'],doc:[['BTicino FC80CC','https://dar.bticino.it/asset/Documents/LE11503AE.pdf']]},
{id:'load',g:'q',n:['Non far saltare il contatore','Keep the supply from tripping'],q:['Se consumi troppo, si ferma da solo il carico meno importante.','If you use too much, the least important load stops by itself.'],prods:['F80GC'],gap:30,
parts:[jD('gc','F80GC','kW','Gestione carichi','Load manager',{L:['t',.1,'L'],N:['t',.3,'N'],I:['t',.5,'L in',1],P:['t',.7,'Lp'],X:['t',.9,'Ln']},{mm:92}),jB('r1','CDA240H','40 A','Carichi importanti','Priority loads'),jB('m2','GA8813A16','C16 A','Scaldabagno, con salvavita','Water heater, with RCD')],
ext:[jIn(),jX('home','rcds','Le linee di casa','The home’s lines',['L','N']),jX('heater','heater','Scaldabagno','Water heater',['L','N','PE'])],
w:`in.L>gc.I L 6
in.L>gc.L L 1,5
in.N>gc.N N 1,5
gc.P>r1.1 L 6
in.N>r1.N N 6
gc.X>m2.1 SL 2,5
in.N>m2.N N 2,5
r1.2>home.L L 6
r1.N2>home.N N 6
m2.2>heater.L SL 2,5
m2.N2>heater.N N 2,5
in.PE>pe.bar PE 6
heater.PE>pe.bar PE 2,5`,
st:[jQ('La fase di casa entra nel morsetto di ingresso: tutto il consumo passa di qui, fino a 28 A.','The home’s live goes into the input terminal: all the usage passes here, up to 28 A.',[0]),jQ('Altri due fili sottili alimentano l’apparecchio.','Two more thin wires power the device.',[1,2]),jQ('Da Lp esce la fase dei carichi importanti: non viene mai staccata.','Lp feeds the priority loads: it is never cut.',[3,4,7,8]),jQ('Da Ln esce la fase dello scaldabagno: è quella che si può staccare. Al massimo 4 kW. Il suo C16 ha il salvavita dentro, perché non passa dall’altro.','Ln feeds the water heater: this is the one that can be cut. 4 kW at most. Its C16 has a built-in RCD, because it does not go through the other one.',[5,6,9,10]),jQ('Le terre vanno alla barretta. Poi si imposta la soglia: di fabbrica è 3,30 kW.','Earths go to the bar. Then set the threshold: the factory value is 3.30 kW.',[11,12])],
c:S=>[['gc.I','gc.P',1],['gc.I','gc.X',!S.big]],load:S=>[['gc','gc.L','gc.N'],['home','home.L','home.N'],['heater','heater.L','heater.N']],acts:[['big',['Accendi forno e lavatrice','Turn on oven and washer'],S=>({big:1})]],
say:S=>S.big?['3,6 kW: suona l’avviso, dopo 120 secondi stacca lo scaldabagno, poi lo riaccende da solo.','3.6 kW: the alarm sounds, after 120 seconds it cuts the water heater, then turns it back on by itself.']:['1,8 kW: sotto la soglia, tutto acceso.','1.8 kW: below the threshold, everything is on.'],
err:['Collegare a Ln il frigo o l’allarme: si fermerebbero loro.','Wiring the fridge or alarm to Ln: they would be the ones to stop.'],doc:[['BTicino F80GC','https://dar.bticino.it/asset/Documents/N0869B.pdf']]},
{id:'rearm',g:'q',n:['Salvavita che si rialza da solo','RCD that resets itself'],q:['Dopo un temporale la corrente torna anche se non sei in casa.','After a storm the power returns even if you are away.'],prods:['CDA240SC','CDA225SC','CDA240SP','F80SG','F80SGB','F80SGPN'],
parts:[jB('main','MYN232','C32','Generale','Main switch'),jB('r','CDA240SC','40 A','Riarmo automatico','Auto reset',{st:S=>({alarm:S.per?1:0})}),jB('mcb','MYN516','C16','Congelatore','Freezer')],ext:[jIn('Dal contatore','From the meter'),jX('socket','socket','Congelatore','Freezer',['L','PE','N'])],
w:`in.L>main.1 L 10
in.N>main.3 N 10
main.2>r.1 L 6
main.4>r.3 N 6
r.2>mcb.1 L 4
r.4>mcb.N N 4
mcb.2>socket.L L 2,5
mcb.N2>socket.N N 2,5
in.PE>pe.bar PE 10
socket.PE>pe.bar PE 2,5`,
st:[jQ('Occupa tre posti: due per il salvavita, uno per il motorino.','It takes three slots: two for the RCD, one for the small motor.',[]),jQ('Fase su 1 e neutro su 3, in alto. Funziona solo tra fase e neutro, mai tra due fasi.','Live on 1 and neutral on 3, at the top. It works only between live and neutral, never between two lives.',[0,1,2,3]),jQ('Le uscite 2 e 4 alimentano le linee da tenere sempre accese.','Outputs 2 and 4 feed the lines that must always stay on.',[4,5,6,7]),jQ('Le terre vanno alla barretta: senza terra il controllo dell’isolamento non può funzionare bene.','Earths go to the bar: without earth the insulation check cannot work properly.',[8,9])],
load:S=>[['socket','socket.L','socket.N']],acts:[['tmp',['Scatto per un temporale','Trip in a storm'],S=>({trip:['r']})],['per',['Guasto che resta','A fault that stays'],S=>({trip:['r'],per:1})]],
say:S=>S.per?['Controlla, trova ancora il guasto e non si richiude. Serve l’elettricista.','It checks, still finds the fault and stays open. An electrician is needed.']:S.trip?['È scattato. Tra poco controlla la linea: se è sana, si richiude da solo.','It has tripped. Soon it checks the line: if healthy, it closes by itself.']:['Tutto acceso, spia verde.','All on, green light.'],auto:{tmp:3200},
err:['Usarlo al posto della riparazione: se scatta ogni settimana, c’è un guasto da trovare.','Using it instead of a repair: if it trips every week, there is a fault to find.'],doc:[['Hager CDA240SC','https://assets.hager.com/step-content/P/HA_22826327/Document/std.lang.all/ID1_ID_CDA2XXSC_6LE005614AA_WEB.pdf']]},
{id:'car',g:'q',n:['Linea per l’auto elettrica','Electric car line'],q:['Un cavo tutto suo, dal quadro al box.','A cable of its own, from the panel to the garage.'],prods:['V2C Trydan','Hager XVR111S colonnina witty one 11 kW con presa','Hager XVR111C colonnina witty one 11 kW con cavo'],
parts:[jB('r','CDA240H','40 A','Salvavita dell’auto','Car RCD'),jB('mcb','MYN232','C32','Colonnina','Charger')],ext:[jIn(),jX('car','car','Colonnina 7,4 kW','7.4 kW charger',['L','N','PE'],{o:'V2C Trydan'})],
w:`in.L>r.1 L 6
in.N>r.N N 6
r.2>mcb.1 L 6
r.N2>mcb.3 N 6
mcb.2>car.L L 6
mcb.4>car.N N 6
in.PE>pe.bar PE 6
car.PE>pe.bar PE 6`,
st:[jQ('Leggi la scheda della colonnina: deve avere il controllo dei 6 mA in continua. Se non ce l’ha, il salvavita deve essere di tipo B.','Read the charger’s sheet: it must have 6 mA DC detection. If it does not, the RCD must be type B.',[]),jQ('Un salvavita solo per l’auto: se scatta, la casa non se ne accorge.','An RCD just for the car: if it trips, the home does not notice.',[0,1]),jQ('Poi il C32, che protegge il cavo.','Then the C32, which protects the cable.',[2,3]),jQ('Cavo da 6 mm² fino alla colonnina, da solo nel suo tubo.','6 mm² cable up to the charger, alone in its conduit.',[4,5]),jQ('Anche la terra è da 6 mm².','Earth is 6 mm² too.',[6,7])],
load:S=>[['car','car.L','car.N',!S.wait]],acts:[['wait',['La casa consuma molto','The home draws a lot'],S=>({wait:1})]],say:S=>S.wait?['Con il controllo dei carichi la colonnina rallenta o aspetta, poi riparte.','With load control the charger slows down or waits, then starts again.']:['L’auto carica a 7,4 kW: è più del contratto di molte case. Imposta il limite nell’app.','The car charges at 7.4 kW: more than many homes’ contract. Set the limit in the app.'],
err:['Usare la linea prese del box: non regge ore di carica piena.','Using the garage socket line: it cannot take hours of full charge.'],note:['Le colonnine trifase usano tre fasi: cambiano interruttore, salvavita e cavo.','Three-phase chargers use three lives: breaker, RCD and cable all change.'],doc:[['Hager CDA','https://assets.hager.com/step-content/P/HA_39282898/Document/std.lang.all/ID1_ID_6LE009043AA.pdf']]},
{id:'hob',g:'q',n:['Linea per l’induzione','Induction hob line'],q:['Il carico più grande della cucina ha la sua strada.','The kitchen’s biggest load gets its own road.'],prods:['MYN532','MYN525'],
parts:[jB('r','CDF540D','40 A','Salvavita 2','RCD 2'),jB('mcb','MYN532','C32','Induzione','Hob')],ext:[jIn(),jX('hob','hob','Piano a induzione','Induction hob',['L','N','PE'])],
w:`in.L>r.1 L 6
in.N>r.N N 6
r.2>mcb.1 L 6
r.N2>mcb.N N 6
mcb.2>hob.L L 6
mcb.N2>hob.N N 6
in.PE>pe.bar PE 6
hob.PE>pe.bar PE 6`,
st:[jQ('Leggi la potenza sulla targhetta del piano: 7,2 kW sono 31 A.','Read the power on the hob’s label: 7.2 kW is 31 A.',[]),jQ('Il C32 prende fase e neutro dal salvavita.','The C32 takes live and neutral from the RCD.',[0,1,2,3]),jQ('Cavo da 6 mm² fino alla scatola dietro il forno.','6 mm² cable up to the box behind the oven.',[4,5]),jQ('Sulla morsettiera del piano si mettono i ponticelli come nel disegno «230 V monofase» del suo manuale. Poi la terra.','On the hob’s terminal block, fit the links as in the “230 V single phase” drawing of its manual. Then the earth.',[6,7])],
load:S=>[['hob','hob.L','hob.N']],acts:[['short',['Tutte le zone al massimo','All zones at full'],S=>({hi:1})]],say:S=>S.hi?['Su un contratto da 3 kW salterebbe il contatore: si limita la potenza nel menu del piano.','On a 3 kW contract the supply would trip: limit the power in the hob’s menu.']:['Il piano è acceso: nessun altro apparecchio è su questa linea.','The hob is on: no other appliance is on this line.'],
err:['Tagliare il cavo del piano e metterci una spina da 16 A.','Cutting the hob’s cable and fitting a 16 A plug.'],doc:[['Hager MYN532','https://hager.com/it/catalogo/prodotti/myn532']]},
{id:'wash',g:'q',n:['Lavatrice o clima, da soli','Washer or air con, on their own'],q:['Interruttore e salvavita in un pezzo solo: scatta solo quella linea.','Breaker and RCD in one piece: only that line trips.'],prods:['GN8813F16','GA8813A16','GA8813A10','GA8813A25','GC8813AC16','ADC816H','ADC810H','ADC820H','ADC825H','ADC916H','ADC925H'],
parts:[jB('main','MYN232','C32','Generale','Main switch'),jB('r','GN8813F16','C16 F','Lavatrice','Washer')],ext:[jIn('Dal contatore','From the meter'),jX('washer','washer','Lavatrice','Washing machine',['L','N','PE'])],
w:`in.L>main.1 L 10
in.N>main.3 N 10
main.2>r.1 L 6
main.4>r.N N 6
r.2>washer.L L 2,5
r.N2>washer.N N 2,5
in.PE>pe.bar PE 10
washer.PE>pe.bar PE 2,5`,
st:[jQ('Si aggancia accanto agli altri salvavita, non dopo uno di loro: altrimenti scattano insieme.','Clip it beside the other RCDs, not after one of them: otherwise they trip together.',[]),jQ('Fase e neutro arrivano direttamente dal generale.','Live and neutral come straight from the main switch.',[0,1,2,3]),jQ('In uscita parte il cavo della lavatrice. Il neutro sta sul morsetto segnato N.','At the output the washer’s cable starts. Neutral goes on the terminal marked N.',[4,5]),jQ('La terra va alla barretta.','Earth goes to the bar.',[6,7])],
load:S=>[['washer','washer.L','washer.N']],acts:[['leak',['La lavatrice disperde','The washer leaks'],S=>({trip:['r']})]],say:S=>S.trip?['Scatta solo lei. Frigo, luci e centralina continuano.','Only this one trips. Fridge, lights and hub carry on.']:['Il tipo F vede anche le dispersioni dei motori a inverter.','Type F also sees leaks from inverter motors.'],
err:['Metterlo sotto un altro salvavita da 30 mA.','Putting it below another 30 mA RCD.'],doc:[['BTicino GN8813F16','https://catalogo.bticino.it/pdf/scheda-prodotto/BTI-GN8813F16']]},
{id:'step',g:'q',n:['Corridoio: relè smart e pulsanti','Hallway: smart relay and buttons'],q:['I pulsanti restano, la luce diventa connessa.','The buttons stay, the light becomes connected.'],prods:['FC80RC'],
parts:[jB('mcb','MYN510','C10','Luci','Lights'),jD('rc','FC80RC','16 A','Relè luci smart','Smart light relay',{C1:['t',.2],C2:['t',.8],LOAD:['b',.5,'Load',1],N:['b',.17],L:['b',.83]},{mm:40,st:S=>({on:S.go?1:0})})],
ext:[jIn('Dal salvavita','From the RCD'),jX('b1','button','Pulsante letto','Bedside button',['1','2'],{on:S=>S.p}),jX('b2','button','Pulsante porta','Door button',['1','2'],{on:S=>S.p}),jX('lamp','lamp','Luce del corridoio','Hallway light',['L','N','PE'])],
w:`in.L>mcb.1 L 4
in.N>mcb.N N 4
mcb.N2>rc.N N 1,5
mcb.2>rc.L L 1,5
rc.LOAD>lamp.L SL 1,5
mcb.N2>lamp.N N 1,5
rc.C1>b1.1 SL 1,5
rc.C2>b1.2 SL 1,5
b1.1>b2.1 SL 1,5
b1.2>b2.2 SL 1,5
in.PE>pe.bar PE 4
lamp.PE>pe.bar PE 1,5`,
st:[jQ('Togli il vecchio relè passo-passo e segna i suoi fili: pulsanti, fase, lampada.','Remove the old step relay and label its wires: buttons, live, lamp.',[]),jQ('Il C10 delle luci alimenta il relè: neutro su N, fase su L.','The lighting C10 powers the relay: neutral on N, live on L.',[0,1,2,3]),jQ('Load va alla lampada. Il neutro della lampada resta diretto.','Load goes to the lamp. The lamp’s neutral stays direct.',[4,5]),jQ('Tutti i pulsanti, fino a dieci, stanno in parallelo tra C1 e C2.','All the buttons, up to ten, sit in parallel between C1 and C2.',[6,7,8,9]),jQ('La terra va alla barretta e alla lampada.','Earth goes to the bar and to the lamp.',[10,11])],
c:S=>[['rc.L','rc.LOAD',S.go]],load:S=>[['rc','rc.L','rc.N'],['lamp','lamp.L','lamp.N']],s0:{go:1},acts:[['go',['Premi un pulsante','Press a button'],S=>({go:1})]],say:S=>S.go?['Un tocco da qualsiasi pulsante, dal telefono o dalla voce: luce accesa.','One tap on any button, phone or voice: light on.']:['Un altro tocco: luce spenta. Il relè ricorda lo stato.','Another tap: light off. The relay remembers the state.'],
err:['Usare interruttori che restano premuti: servono pulsanti che tornano indietro.','Using switches that stay down: you need buttons that spring back.'],doc:[['BTicino FC80RC','https://dar.bticino.it/asset/Documents/LE11504AD.pdf']]},
{id:'latch',g:'q',n:['Relè passo-passo classico','Classic step relay'],q:['Com’era fatto il corridoio degli anni ’80, e come si sostituisce.','How the 1980s hallway was made, and how to replace it.'],prods:['EPN520','EPN515','EPN521','EPN525'],
parts:[jB('mcb','MYN510','C10','Luci','Lights'),jD('ep','EPN520','16 A','Relè passo-passo','Step relay',jT.con,{st:S=>({on:S.go?1:0})})],
ext:[jIn('Dal salvavita','From the RCD'),jX('b1','button','Pulsanti','Buttons',['1','2'],{on:S=>S.p}),jX('lamp','lamp','Luce','Light',['L','N','PE'])],
w:`in.L>mcb.1 L 4
in.N>mcb.N N 4
mcb.2>b1.1 L 1,5
b1.2>ep.A1 SL 1,5
mcb.N2>ep.A2 N 1,5
mcb.2>ep.1 L 1,5
ep.2>lamp.L SL 1,5
mcb.N2>lamp.N N 1,5
in.PE>pe.bar PE 4
lamp.PE>pe.bar PE 1,5`,
st:[jQ('Il C10 delle luci alimenta tutto.','The lighting C10 feeds everything.',[0,1]),jQ('La fase passa dal pulsante e arriva alla bobina, A1. A2 va al neutro.','Live goes through the button and reaches the coil, A1. A2 goes to neutral.',[2,3,4]),jQ('Il contatto 1-2 porta la fase alla lampada.','Contact 1-2 brings live to the lamp.',[5,6]),jQ('Neutro e terra vanno diretti alla lampada.','Neutral and earth go straight to the lamp.',[7,8,9])],
c:S=>[['b1.1','b1.2',S.p],['ep.1','ep.2',S.go]],load:S=>[['coil','ep.A1','ep.A2',!!S.p],['lamp','lamp.L','lamp.N']],acts:[['go',['Premi il pulsante','Press the button'],S=>({go:1})]],pulse:'p',s0:{go:1},say:S=>S.go?['Un impulso alla bobina: il contatto cambia posizione e ci resta.','One pulse to the coil: the contact changes position and stays there.']:['Un altro impulso e la luce si spegne.','Another pulse and the light goes off.'],
err:['Tenere il pulsante premuto a lungo: la bobina non è fatta per restare alimentata più di un’ora.','Holding the button down: the coil is not made to stay powered for more than an hour.'],doc:[['Hager, relè passo-passo','https://assets.hager.com/step-content/P/HA_22842868/Document/std.lang.all/LATCHINGRELAYS.pdf']]},
{id:'night',g:'q',n:['Luci esterne al tramonto','Outdoor lights at sunset'],q:['L’orologio conosce il tramonto di Milano, tutto l’anno.','The timer knows Milan’s sunset, all year.'],prods:['EGN100','EGN200','EE180','EHN171','EHN010'],
parts:[jB('mcb','MYN510','C10','Luci esterne','Outdoor lights'),jD('eg','EGN100','EGN100','Orario astronomico','Astronomic timer',{1:['t',.11,'1'],3:['t',.37,'3',1],5:['t',.63,'5',1],7:['t',.89,'7']},{mm:58,st:S=>({on:S.go?1:0})})],
ext:[jIn('Dal salvavita','From the RCD'),jX('lamp','lamp','Luci del balcone','Balcony lights',['L','N','PE'])],
w:`in.L>mcb.1 L 4
in.N>mcb.N N 4
mcb.N2>eg.1 N 1,5
mcb.2>eg.5 L 1,5
mcb.2>eg.7 L 1,5
eg.3>lamp.L SL 1,5
mcb.N2>lamp.N N 1,5
in.PE>pe.bar PE 4
lamp.PE>pe.bar PE 1,5`,
st:[jQ('Il C10 protegge la linea del balcone.','The C10 protects the balcony line.',[0,1]),jQ('Neutro su 1 e fase su 5: così l’orologio si accende.','Neutral on 1 and live on 5: this powers the timer.',[2,3]),jQ('La fase entra anche nel contatto, morsetto 7.','Live also enters the contact, terminal 7.',[4]),jQ('Dal morsetto 3 esce la fase comandata verso le lampade.','Terminal 3 sends switched live to the lamps.',[5]),jQ('Neutro e terra vanno diretti. Con l’app Hager Mood imposti Milano e il tramonto.','Neutral and earth go directly. In the Hager Mood app you set Milan and sunset.',[6,7,8])],
c:S=>[['eg.7','eg.3',S.go]],load:S=>[['eg','eg.5','eg.1'],['lamp','lamp.L','lamp.N']],s0:{go:1},acts:[['go',['Arriva il tramonto','Sunset comes'],S=>({go:1})]],say:S=>S.go?['Tramonto: il contatto tra 7 e 3 si chiude.','Sunset: the contact between 7 and 3 closes.']:['È giorno: contatto aperto, lampade spente.','Daytime: contact open, lamps off.'],
err:['Superare il carico: 400 W di lampade LED. Oltre serve un contattore.','Going over the load: 400 W of LED lamps. Above that you need a contactor.'],doc:[['Hager EGN100','https://assets.hager.com/step-content/P/HA_22814245/Document/std.lang.all/6LE005557C_EGN100_L_A3_B_IT-FIN_WEB.pdf']]},
{id:'bell',g:'q',n:['Campanello con trasformatore','Doorbell with a transformer'],q:['Dal trasformatore in poi la tensione è bassa e sicura.','From the transformer onwards the voltage is low and safe.'],prods:['ST305','ST303','SU212','E86','E87','E88'],gap:34,
parts:[jB('mcb','MYN506','C6','Campanello','Doorbell'),jD('tr','ST305','16 VA','Trasformatore','Transformer',{L:['t',.25],N:['t',.75],0:['b',.2,'0'],8:['b',.5,'8 V'],12:['b',.8,'12 V']},{mm:48})],
ext:[jIn('Dal salvavita','From the RCD'),jX('btn','button','Pulsante alla porta','Button at the door',['1','2'],{on:S=>S.p}),jX('bell','bell','Suoneria 12 V','12 V bell',['1','2'])],
w:`in.L>mcb.1 L 1,5
in.N>mcb.N N 1,5
mcb.2>tr.L L 1,5
mcb.N2>tr.N N 1,5
tr.12>btn.1 LOW 0,75
btn.2>bell.1 LOW 0,75
bell.2>tr.0 LOWB 0,75`,
st:[jQ('Un C6 basta e avanza per il trasformatore.','A C6 is more than enough for the transformer.',[0,1]),jQ('In alto entra il 230 V.','230 V goes in at the top.',[2,3]),jQ('In basso escono 8 o 12 V: si usa una coppia sola, mai tutte e due.','8 or 12 V comes out at the bottom: use one pair only, never both.',[4]),jQ('Il pulsante interrompe un filo, poi c’è la suoneria, poi si torna a 0.','The button breaks one wire, then the bell, then back to 0.',[5,6])],
c:S=>[['btn.1','btn.2',S.p]],load:S=>[['tr','tr.L','tr.N'],['bell','bell.1','bell.2',1,['tr.12','tr.0','tr']]],acts:[['p',['Suona il campanello','Ring the bell'],S=>({p:1})]],auto:{p:1500},say:S=>S.p?['Il pulsante chiude il giro a 12 V e la suoneria suona.','The button closes the 12 V loop and the bell rings.']:['Pulsante aperto: nessuna corrente nel giro a bassa tensione.','Button open: no current in the low-voltage loop.'],
err:['Usarlo con un videocampanello che chiede 16-24 V: questo modello dà solo 8 o 12 V.','Using it with a video doorbell that asks for 16-24 V: this model gives only 8 or 12 V.'],doc:[['Hager, trasformatori','https://assets.hager.com/step-content/P/HA_22845681/Document/std.lang.all/TRANSFORMERS.pdf']],tq:'1,2'},
{id:'bus',g:'q',n:['Impianto a bus (KNX)','Bus system (KNX)'],q:['Due fili portano i comandi, il quadro fa tutto il resto.','Two wires carry the commands, the panel does the rest.'],prods:['75010020','75318103','75312114','75319010','75642002','75644002','75740101','TXA114','E49','F411U2','F418U2','F401'],gap:30,
parts:[jB('mcb','MYN510','C10','Luci','Lights'),jD('ps','75010020','KNX','Alimentatore bus','Bus power supply',{L:['t',.3],N:['t',.7],P:['b',.35,'+'],M:['b',.65,'−']},{mm:72}),jD('ac','Hager 75318103 attuatore KNX 8 uscite 10 A','8 ×','Attuatore','Actuator',{L1:['t',.3,'C1 L'],O1:['t',.6,'C1 out'],P:['b',.35,'+'],M:['b',.65,'−']},{mm:80,st:S=>({on:S.go?1:0})})],
ext:[jIn('Dal salvavita','From the RCD'),jX('btn','button','Pulsante KNX','KNX button',[['P','+'],['M','−']],{on:S=>S.go}),jX('lamp','lamp','Lampada','Lamp',['L','N','PE'])],
w:`in.L>mcb.1 L 4
in.N>mcb.N N 4
mcb.2>ps.L L 1,5
mcb.N2>ps.N N 1,5
ps.P>ac.P LOW 0,5
ps.M>ac.M LOWB 0,5
ps.P>btn.P LOW 0,5
ps.M>btn.M LOWB 0,5
mcb.2>ac.L1 L 1,5
ac.O1>lamp.L SL 1,5
mcb.N2>lamp.N N 1,5
in.PE>pe.bar PE 4
lamp.PE>pe.bar PE 1,5`,
st:[jQ('Un interruttore per l’alimentatore del bus e per le luci.','One breaker for the bus supply and the lights.',[0,1]),jQ('Il 230 V entra nell’alimentatore.','230 V goes into the power supply.',[2,3]),jQ('Ne esce il bus: rosso +, nero −. Va all’attuatore nel quadro…','The bus comes out: red +, black −. It goes to the actuator in the panel…',[4,5]),jQ('…e a tutti i pulsanti di casa, sullo stesso cavo.','…and to all the buttons in the home, on the same cable.',[6,7]),jQ('La fase passa dal canale 1 dell’attuatore e arriva alla lampada.','Live goes through channel 1 of the actuator and reaches the lamp.',[8,9]),jQ('Neutro e terra sono diretti. Poi si programma con il software ETS.','Neutral and earth are direct. Then it is programmed with the ETS software.',[10,11,12])],
c:S=>[['ac.L1','ac.O1',S.go]],load:S=>[['ps','ps.L','ps.N'],['lamp','lamp.L','lamp.N']],s0:{go:1},acts:[['go',['Premi il pulsante KNX','Press the KNX button'],S=>({go:1})]],say:S=>S.go?['Il pulsante manda un messaggio sul bus, l’attuatore chiude il canale 1.','The button sends a message on the bus, the actuator closes channel 1.']:['Altro messaggio: canale aperto, luce spenta.','Another message: channel open, light off.'],
err:['Far correre il bus nello stesso tubo del 230 V con cavo non adatto.','Running the bus in the same conduit as 230 V with the wrong cable.'],note:['Disegno di principio: MyHOME e By-me usano due fili come questo, ma tensioni e indirizzi diversi. I sistemi non si mescolano.','Principle drawing: MyHOME and By-me use two wires like this, but different voltages and addresses. Systems cannot be mixed.'],doc:[['Hager 75318103','https://hager.com/it/catalogo/prodotti/75318103']]},
{id:'ceil',g:'c',n:['Cambiare una lampada a soffitto','Replace a ceiling light'],q:['Tre fili, tre morsetti, mezz’ora.','Three wires, three terminals, half an hour.'],prods:[],
parts:[{id:'cn',mm:84,big:'3 ×',n:{it:'Morsetti a leva',en:'Lever connectors'},terms:{L:['t',.2],N:['t',.5],E:['t',.8,'⏚'],L2:['b',.2,'L'],N2:['b',.5,'N'],E2:['b',.8,'⏚']},sw:()=>[['cn.L','cn.L2',1],['cn.N','cn.N2',1],['cn.E','cn.E2',1]]}],
ext:[jIn('Dal soffitto','From the ceiling'),jX('lamp','lamp','Lampada','Lamp',['L','N',['PE','⏚']],{w:96})],
w:`in.L>cn.L SL 1,5
in.N>cn.N N 1,5
in.PE>cn.E PE 1,5
cn.L2>lamp.L SL 1,5
cn.N2>lamp.N N 1,5
cn.E2>lamp.PE PE 1,5`,
st:[jQ('Fotografa i fili della vecchia lampada prima di staccarli.','Photograph the old lamp’s wires before removing them.',[]),jQ('Dal soffitto escono fase comandata, neutro e terra. Nelle case vecchie i colori ingannano: misura.','Switched live, neutral and earth come out of the ceiling. In old homes colours lie: measure.',[0,1,2]),jQ('Fissa la staffa al soffitto con tasselli adatti al peso.','Fix the bracket to the ceiling with plugs suited to the weight.',[]),jQ('Collega i tre fili della lampada, un colore con il suo.','Connect the lamp’s three wires, each colour to its own.',[3,4,5])],
load:S=>[['lamp','lamp.L','lamp.N',!S.off_]],acts:[['off_',['Spegni dal muro','Turn off at the wall'],S=>({off_:1,pw:0})]],say:S=>S.off_?['Senza corrente la lampada smart sparisce dall’app. Lascia il muro acceso e usa un pulsante senza fili.','With no power the smart lamp vanishes from the app. Leave the wall switch on and use a wireless button.']:['La lampada è sempre alimentata: telefono, voce e sensori la comandano.','The lamp always has power: phone, voice and sensors control it.'],
err:['Lasciare libera la terra di una lampada in metallo.','Leaving the earth of a metal lamp unconnected.'],note:['Vale per plafoniere, sospensioni e applique a 230 V. Il simbolo con due quadrati sulla lampada dice che la terra non serve.','It applies to 230 V ceiling lights, pendants and wall lights. A double-square symbol on the lamp means no earth is needed.'],doc:[]},
{id:'down',g:'c',n:['Faretti nel controsoffitto','Spots in a false ceiling'],q:['Il cavo salta da un faretto all’altro, sempre in parallelo.','The cable hops from one spot to the next, always in parallel.'],prods:[],gap:30,
parts:[1,2,3].map(i=>({id:'c'+i,mm:52,big:'',n:{it:'Scatola '+i,en:'Box '+i},terms:{L:['t',.25],N:['t',.75],L2:['b',.25,'L'],N2:['b',.75,'N']},sw:()=>[[`c${i}.L`,`c${i}.L2`,1],[`c${i}.N`,`c${i}.N2`,1]]})),
ext:[jIn('Dalla scatola','From the box',['L','N']),...[1,2,3].map(i=>jX('s'+i,'lamp','Faretto '+i,'Spot '+i,['L','N'],{w:70,on:(S,m)=>m.on['s'+i]}))],
w:`in.L>c1.L SL 1,5
in.N>c1.N N 1,5
c1.L>c2.L SL 1,5
c1.N>c2.N N 1,5
c2.L>c3.L SL 1,5
c2.N>c3.N N 1,5
c1.L2>s1.L SL 1,5
c1.N2>s1.N N 1,5
c2.L2>s2.L SL 1,5
c2.N2>s2.N N 1,5
c3.L2>s3.L SL 1,5
c3.N2>s3.N N 1,5`,
st:[jQ('Segna i fori con una dima, lontano da travetti e tubi. Fai un foro di prova.','Mark the holes with a template, away from joists and pipes. Cut one test hole.',[]),jQ('La linea arriva alla prima scatolina.','The line reaches the first small box.',[0,1]),jQ('Da qui prosegue alla seconda e alla terza: stessi morsetti, stesso colore.','From here it goes on to the second and third: same terminals, same colour.',[2,3,4,5]),jQ('Da ogni scatolina scendono due fili al faretto.','Two wires drop from each box to its spot.',[6,7,8,9,10,11]),jQ('Chiudi le scatoline, piega le molle e infila il faretto.','Close the boxes, bend the springs and push the spot in.',[])],
c:S=>[],load:S=>[1,2,3].map(i=>['s'+i,`s${i}.L`,`s${i}.N`,!(S.one&&i==2)]),acts:[['one',['Si brucia il faretto 2','Spot 2 burns out'],S=>({one:1})]],say:S=>S.one?['Gli altri restano accesi: in parallelo ognuno vive da solo.','The others stay on: in parallel each lives on its own.']:['Tre faretti, stessa tensione per tutti.','Three spots, same voltage for all.'],
err:['Collegarli in fila uno dentro l’altro, come le luci di Natale.','Wiring them one through the other, like Christmas lights.'],note:['Se il faretto ha la vite di terra, il giallo-verde fa lo stesso giro.','If the spot has an earth screw, yellow-green makes the same trip.'],doc:[]},
{id:'led',g:'c',n:['Striscia LED con alimentatore','LED strip with a driver'],q:['230 V da una parte, 24 V dall’altra.','230 V on one side, 24 V on the other.'],prods:['Casambi TRDO dimmer LED 4 canali'],gap:40,
parts:[{id:'dr',mm:104,big:'24 V',n:{it:'Alimentatore',en:'Driver'},terms:{L:['t',.3],N:['t',.7],P:['b',.3,'+'],M:['b',.7,'−']}},{id:'ct',mm:104,big:'',col:'#dfe6ea',n:{it:'Dimmer smart 24 V',en:'Smart 24 V dimmer'},terms:{P:['b',.12,'+ in'],M:['b',.35,'− in'],A:['b',.65,'+ out'],W:['b',.88,'−']}}],
ext:[jIn('Dalla linea luci','From the lighting line',['L','N']),jX('strip','strip','Striscia LED 24 V','24 V LED strip',[['P','+'],['M','−']],{w:120})],
w:`in.L>dr.L L 1,5
in.N>dr.N N 1,5
dr.P>ct.P LOW 1,5
dr.M>ct.M LOWB 1,5
ct.A>strip.P LOW 1,5
ct.W>strip.M LOWB 1,5`,
st:[jQ('Fai il conto: metri × watt al metro, più il 20%. È la potenza dell’alimentatore.','Do the sum: metres × watts per metre, plus 20%. That is the driver’s power.',[]),jQ('Fase e neutro entrano nell’alimentatore, in un punto che resta raggiungibile.','Live and neutral go into the driver, in a place you can still reach.',[0,1]),jQ('Escono 24 V: + e − vanno al dimmer.','24 V comes out: + and − go to the dimmer.',[2,3]),jQ('Dal dimmer alla striscia. Se inverti + e − non si accende.','From the dimmer to the strip. Swap + and − and it will not light.',[4,5]),jQ('Sopra i 5 metri si alimenta da tutti e due i lati, altrimenti la fine è più scura.','Beyond 5 metres feed it from both ends, otherwise the far end is dimmer.',[])],
c:S=>[['ct.P','ct.A',S.go],['ct.M','ct.W',S.go]],load:S=>[['dr','dr.L','dr.N'],['strip','strip.P','strip.M',1,['dr.P','dr.M','dr']]],s0:{go:1},acts:[['go',['Accendi la striscia','Turn the strip on'],S=>({go:1})]],say:S=>S.go?['L’alimentatore dà 24 V, il dimmer regola quanta luce esce.','The driver gives 24 V, the dimmer sets how much light comes out.']:['L’alimentatore resta acceso e consuma pochissimo.','The driver stays on and uses very little.'],
err:['Collegare una striscia a 12 V a un alimentatore da 24 V: si brucia subito.','Connecting a 12 V strip to a 24 V driver: it burns at once.'],note:['Le strisce con la spina (Hue, Govee, Aqara) hanno già tutto: basta la presa.','Strips with a plug (Hue, Govee, Aqara) have it all: a socket is enough.'],doc:[]},
{id:'sock',g:'c',n:['Presa connessa a muro','Connected wall socket'],q:['Al posto della presa vecchia, nella stessa scatola.','In place of the old socket, in the same box.'],prods:['BTicino Living Now K4531C presa connessa','BTicino Livinglight L4531C presa connessa'],
parts:[jD('s','BTicino Living Now K4531C presa connessa','16 A','Presa connessa','Connected socket',{L:['t',.25],E:['t',.5,'⏚'],N:['t',.75]},{mm:84,din:0,sw:0})],ext:[jIn('Dalla scatola 503','From the 503 box'),jX('ap','washer','Apparecchio','Appliance',['L','N'],{at:0})],
w:`in.L>s.L L 2,5
in.N>s.N N 2,5
in.PE>s.E PE 2,5`,
st:[jQ('Togli la placca e la presa vecchia. Conta i fili: ne servono tre.','Remove the plate and the old socket. Count the wires: you need three.',[]),jQ('Fase su L e neutro su N: qui l’ordine conta, perché la presa misura.','Live on L and neutral on N: here the order matters, because the socket measures.',[0,1]),jQ('Il giallo-verde al centro.','Yellow-green in the centre.',[2]),jQ('Aggancia al supporto, chiudi la placca e aggiungila all’app.','Clip it to the frame, close the plate and add it in the app.',[])],
load:S=>[['s','s.L','s.N'],['ap','s.L','s.N',!S.off_]],acts:[['off_',['Spegni dal telefono','Turn off from the phone'],S=>({off_:1})]],say:S=>S.off_?['La presa apre il contatto: l’apparecchio è spento.','The socket opens its contact: the appliance is off.']:['Presa accesa: nell’app leggi quanti watt usa.','Socket on: the app shows how many watts it uses.'],
err:['Metterla dove manca la terra.','Fitting it where there is no earth.'],note:['La posizione dei morsetti cambia da marca a marca: vale la lettera scritta sul retro.','Terminal positions change from brand to brand: go by the letter printed on the back.'],doc:[['BTicino K4531C','https://catalogo.bticino.it/pdf/scheda-prodotto/BTI-K4531C']]},
{id:'thermo',g:'c',n:['Termostato e caldaia','Thermostat and boiler'],q:['Un contatto che si chiude: la caldaia parte.','A contact that closes: the boiler starts.'],prods:[],gap:60,
parts:[{id:'t',o:'BTicino Smarther 2 with Netatmo XM8002',mm:92,big:'21°',n:{it:'Termostato',en:'Thermostat'},terms:{L:['t',.3],N:['t',.7],C:['b',.3,'C'],NO:['b',.7,'NO']}}],
ext:[jIn('Dalla linea luci','From the lighting line',['L','N']),jX('boiler','boiler','Caldaia: morsetti TA','Boiler: TA terminals',[['1','TA'],['2','TA']],{w:100})],
w:`in.L>t.L L 1,5
in.N>t.N N 1,5
t.C>boiler.1 LOW 1,5
t.NO>boiler.2 LOW 1,5`,
st:[jQ('Spegni la caldaia e la sua linea nel quadro.','Turn off the boiler and its line in the panel.',[]),jQ('Fase e neutro alimentano il termostato. I modelli a pile non hanno questi due fili.','Live and neutral power the thermostat. Battery models do not have these two wires.',[0,1]),jQ('Gli altri due fili sono un contatto pulito: vanno ai morsetti TA della caldaia, dove c’era il vecchio termostato.','The other two wires are a dry contact: they go to the boiler’s TA terminals, where the old thermostat was.',[2,3]),jQ('Togli il ponticello dai morsetti TA, se c’è. Altrimenti la caldaia resta sempre accesa.','Remove the link from the TA terminals, if there is one. Otherwise the boiler stays on forever.',[])],
c:S=>[['t.C','t.NO',S.go]],load:S=>[['t','t.L','t.N'],['boiler','t.L','t.N',!!S.go]],s0:{go:1},acts:[['go',['In casa fa freddo','The home gets cold'],S=>({go:1})]],say:S=>S.go?['18° in casa, ne vuoi 21: il contatto si chiude e la caldaia scalda.','18° at home, you want 21: the contact closes and the boiler heats.']:['21° raggiunti: il contatto si apre e la caldaia si ferma.','21° reached: the contact opens and the boiler stops.'],
err:['Portare 230 V sui morsetti TA: la scheda della caldaia si brucia.','Putting 230 V on the TA terminals: the boiler’s board burns.'],note:['Disegno di principio per termostati acceso/spento. I modelli OpenTherm usano due fili dedicati della caldaia. Le sigle cambiano: vale il foglio del tuo modello.','Principle drawing for on/off thermostats. OpenTherm models use two dedicated boiler wires. Labels vary: go by your model’s sheet.'],doc:[]},
{id:'wpan',g:'c',n:['Schermo a muro al posto dell’interruttore','Wall screen instead of the switch'],q:['Uno schermo che comanda la casa e accende la luce di prima.','A screen that runs the home and still turns on the old light.'],prods:[],
parts:[{id:'p',o:'SONOFF NSPanel',mm:90,big:'',n:{it:'Schermo',en:'Screen'},terms:{L:['t',.3],N:['t',.7],O:['b',.3,'L1'],O2:['b',.7,'L2']}}],ext:[jIn('Dalla scatola 503','From the 503 box',['L','N']),jX('lamp','lamp','Luce della stanza','Room light',['L','N','PE'])],
w:`in.L>p.L L 1,5
in.N>p.N N 1,5
p.O>lamp.L SL 1,5
in.N>lamp.N N 1,5`,
st:[jQ('Controlla che nella scatola ci sia il neutro: senza, lo schermo non si accende.','Check there is a neutral in the box: without it the screen will not turn on.',[]),jQ('Fase e neutro alimentano lo schermo.','Live and neutral power the screen.',[0,1]),jQ('Il filo che andava alla lampada passa sull’uscita 1.','The wire that went to the lamp moves to output 1.',[2]),jQ('Il neutro della lampada resta com’era.','The lamp’s neutral stays as it was.',[3]),jQ('Chiudi con la staffa e collega lo schermo al Wi-Fi.','Close it on its bracket and connect the screen to the Wi-Fi.',[])],
c:S=>[['p.L','p.O',S.go]],load:S=>[['p','p.L','p.N'],['lamp','lamp.L','lamp.N']],s0:{go:1},acts:[['go',['Tocca lo schermo','Tap the screen'],S=>({go:1})]],say:S=>S.go?['Il relè dentro lo schermo si chiude: luce accesa.','The relay inside the screen closes: light on.']:['Relè aperto, ma lo schermo resta acceso.','Relay open, but the screen stays on.'],
err:['Comprare la versione quadrata americana o la profonda per una scatola rettangolare italiana: misura prima.','Buying the square US or deep version for a rectangular Italian box: measure first.'],note:['Le sigle delle uscite cambiano da modello a modello: vale il foglio del prodotto.','Output labels change from model to model: go by the product sheet.'],doc:[]},
{id:'gate',g:'c',n:['Cancello o portone: contatto pulito','Gate or front door: dry contact'],q:['Il modulo fa quello che fa il pulsante: un tocco.','The module does what the button does: one tap.'],prods:['Meross MSG100','Ajax Relay contatto pulito','BTicino FC80AC contatto pulito con misura'],gap:50,
parts:[{id:'m',mm:92,big:'',n:{it:'Modulo smart',en:'Smart module'},terms:{P:['t',.3,'+'],M:['t',.7,'−'],C:['b',.3,'C'],NO:['b',.7,'NO']}}],ext:[jX('in','sup','Alimentatore 12 V','12 V power supply',[['L','+'],['N','−']],{at:'t'}),jX('mot','motor','Centralina del cancello','Gate controller',[['1','COM'],['2','START']],{w:104}),jX('btn','button','Pulsante di prima','The old button',['1','2'],{on:S=>S.b})],
w:`in.L>m.P LOW 0,75
in.N>m.M LOWB 0,75
m.C>mot.1 BUS 0,75
m.NO>mot.2 BUS 0,75
mot.1>btn.1 BUS 0,75
mot.2>btn.2 BUS 0,75`,
st:[jQ('Trova sulla centralina del cancello i morsetti del pulsante: spesso COM e START, o passo-passo.','On the gate controller find the button terminals: often COM and START, or step-by-step.',[]),jQ('Alimenta il modulo con la tensione scritta sulla sua etichetta.','Power the module with the voltage printed on its label.',[0,1]),jQ('Il contatto del modulo va in parallelo al pulsante. Non porta tensione, chiude solo il giro.','The module’s contact goes in parallel with the button. It carries no voltage, it only closes the loop.',[2,3]),jQ('Il pulsante vecchio resta dov’è e continua a funzionare.','The old button stays where it is and keeps working.',[4,5]),jQ('Controlla le fotocellule: il cancello deve fermarsi se passa qualcuno.','Check the photocells: the gate must stop if someone walks through.',[])],
c:S=>[['m.C','m.NO',S.go]],load:S=>[['m','m.P','m.M'],['mot','m.P','m.M',!!S.go]],acts:[['go',['Apri dal telefono','Open from the phone'],S=>({go:1})]],auto:{go:1600},say:S=>S.go?['Il contatto si chiude per un istante, come un dito sul pulsante.','The contact closes for a moment, like a finger on the button.']:['In attesa. Il contatto è aperto.','Waiting. The contact is open.'],
err:['Toccare la centralina con la corrente inserita: dentro c’è il 230 V del motore.','Touching the controller with power on: the motor’s 230 V is inside.'],note:['Disegno di principio: vale per garage, cancelli e apriporta con ingresso a contatto pulito.','Principle drawing: it applies to garages, gates and door openers with a dry-contact input.'],doc:[]}];
for(const J of L){J.wires=jW(J.w);J.n={it:J.n[0],en:J.n[1]};const own=J.con;J.con=S=>[...J.parts.flatMap(p=>p.sw?p.sw(S):[]),...(J.c?.(S)||[])];J.steps=[...(J.id=='gate'?[]:jSafe),...J.st,{t:[J.tq?`Stringi ogni vite con il cacciavite dinamometrico: qui il produttore chiede ${J.tq} Nm. Poi tira ogni filo: non deve muoversi.`:'Stringi ogni morsetto alla coppia scritta sull’apparecchio, poi tira ogni filo: non deve muoversi.',J.tq?`Tighten every screw with the torque screwdriver: here the maker asks for ${J.tq.replace(',','.')} Nm. Then pull each wire: it must not move.`:'Tighten every terminal to the torque printed on the device, then pull each wire: it must not move.'],w:'all'}]}
return JOBS.l=L};
// ---- the whole panel, from the choices made in "Il quadro" ----
function qdJob(){const p=qdPlan(),I=p.I,parts=[],ext=[jIn('Dal contatore','From the meter')],W=[],st=[...jSafe],w=(a,b,k,mm,x={})=>{W.push({a,b,k,mm,...x});return W.length-1},big={mcb:o=>'C'+o.sp?.a?.toString().replace(/\D/g,''),rcd:o=>(o.sp?.a||'')+' A'};
const main=I[0],spd=I.find(i=>i.role=='spd'),met=I.find(i=>i.role=='meter'),bell=I.find(i=>/^ST/.test(i.code)),gs=[...new Set(I.filter(i=>i.g).map(i=>i.g))],mk=(i,id,r,x)=>jB(id,i.code,i.k=='rcd'?(i.o.name.match(/(\d+) A/)||[])[1]+' A':(i.o.name.match(/ (C\d+)/)||[])[1]||'',i.it,i.en,{r,gap:0,...x});
parts.push(mk(main,'main',0));let a=['main.2','main.4'];
{const s=[w('in.L','main.1','L',p.I[0].code=='MYN250'?'16':'10'),w('in.N','main.3','N',p.I[0].code=='MYN250'?'16':'10'),w('in.PE','pe.bar','PE',p.I[0].code=='MYN250'?'16':'10')];st.push(jQ('Il cavo che arriva dal contatore: fase e neutro sul generale, terra sulla barretta.','The cable from the meter: live and neutral on the main switch, earth on the bar.',s))}
if(spd){parts.push(jD('spd','SPB715D','SPD','Scaricatore','Surge arrester',{N:['t',.2],L:['t',.42],PE:['b',.75,'⏚']},{r:0,gap:16}));st.push(jQ('Lo scaricatore sta in parallelo, con fili corti. Qui il neutro è a sinistra.','The arrester sits in parallel, with short wires. Here neutral is on the left.',[w('main.2','spd.L','L','6'),w('main.4','spd.N','N','6'),w('spd.PE','pe.bar','PE','6')]))}
if(met){const bigm=/180/.test(met.code);parts.push(jD('met',met.code,'kWh','Misura la casa','Home meter',{1:['t',.17],3:['t',.83],2:['b',.17],4:['b',.83]},{r:0,gap:16,mm:36}));st.push(jQ('La fase attraversa il misuratore, dal morsetto 2 al 4. Il neutro usa 1 e 3.','Live goes through the meter, from terminal 2 to 4. Neutral uses 1 and 3.',[w('main.2','met.2','L',bigm?'10':'6'),w('main.4','met.1','N',bigm?'10':'6')]));a=['met.4','met.3']}
const mm=p.I[0].code=='MYN250'?'10':'6';let prev=a;const T2=c=>/^(MYN2|CDA2\d\dSC)/.test(c)?['1','3','2','4']:['1','N','2','N2'];
gs.forEach((g,gi)=>{const X=I.filter(i=>i.g==g),rc=X[0],id='r'+g,r=gi+1,k=T2(rc.code);parts.push(mk(rc,id,r));const s=[w(prev[0],id+'.'+k[0],'L',mm),w(prev[1],id+'.'+k[1],'N',mm)];st.push(jQ(gi?`Un ponte porta l’alimentazione anche all’ingresso di «${rc.it}».`:`Fase e neutro arrivano a «${rc.it}».`,gi?`A jumper brings the supply to the input of “${rc.en}” too.`:`Live and neutral reach “${rc.en}”.`,s));prev=[id+'.'+k[0],id+'.'+k[1]];
let f=[id+'.'+k[2],id+'.'+k[3]],cb=[],first=1;const Ln=X.filter(i=>i.role=='line');Ln.forEach((i,j)=>{const m='m'+g+'_'+j,q=T2(i.code);parts.push(mk(i,m,r,{gap:first?18:0,line:i}));cb.push(w(f[0],m+'.'+q[0],'L','10',{comb:1,lane:'L'}),w(f[1],m+'.'+q[1],'N','10',{comb:1,lane:'N'}));f=[m+'.'+q[0],m+'.'+q[1]];first=0;
const con=i.boil&&X.find(z=>z.role=='aux');if(con){parts.push(jD('con','ESC225','25 A','Contattore','Contactor',jT.con,{r,gap:18,st:S=>({on:S.go?1:0})}));i._con=1}});
st.push(jQ('Il pettine alimenta tutti gli interruttori di questo gruppo in un colpo solo: una barra per la fase, una per il neutro.','The comb feeds every breaker of this group in one go: one bar for live, one for neutral.',cb));
Ln.forEach((i,j)=>{const m='m'+g+'_'+j,q=T2(i.code),e='e'+g+'_'+j,ms=i.mm||'2,5',c=i._con,o=c?['con.2','con.4']:[m+'.'+q[2],m+'.'+q[3]];ext.push(jX(e,'cable',`${i.it} 3×${ms}`,`${i.en} 3×${ms.replace(',','.')}`,['L','N',['PE','⏚']],{at:r,under:c?'con':m,w:32}));const s=[];if(c)s.push(w(m+'.'+q[2],'con.1','L',ms),w(m+'.'+q[3],'con.3','N',ms));s.push(w(o[0],e+'.L',c?'SL':'L',ms),w(o[1],e+'.N','N',ms),w(e+'.PE','pe.bar','PE',ms));
st.push({...jQ(c?'La linea dello scaldabagno passa dal contattore: entra da 1 e 3, esce da 2 e 4. La bobina (A1, A2) si collega al relè smart: vedi il lavoro «Scaldabagno con contattore».':`Il cavo «${i.it}»: marrone e blu sotto il suo interruttore, giallo-verde sulla barretta.`,c?'The water heater line goes through the contactor: in at 1 and 3, out at 2 and 4. The coil (A1, A2) goes to the smart relay: see the job “Water heater with a contactor”.':`The “${i.en}” cable: brown and blue under its breaker, yellow-green on the bar.`,s)});delete i._con})});
if(bell){const m=parts.find(q=>q.line?.hub)||parts.find(q=>/^m/.test(q.id)&&q.line?.l),q=T2(m.line.code);parts.push(jD('tr','ST303','8 VA','Trasformatore campanello','Doorbell transformer',{L:['t',.25],N:['t',.75],0:['b',.2,'0'],12:['b',.8,'12 V']},{r:m.r,gap:18}));st.push(jQ('Il trasformatore del campanello prende corrente dalla linea della centralina. In basso escono 8 o 12 V.','The doorbell transformer takes power from the hub’s line. 8 or 12 V comes out at the bottom.',[w(m.id+'.'+q[2],'tr.L','L','1,5'),w(m.id+'.'+q[3],'tr.N','N','1,5')]))}
st.push({t:['Controllo finale: ogni vite alla coppia scritta sull’apparecchio (2,8 Nm per i Hager MYN). Poi le misure con lo strumento e il tasto T di ogni salvavita.','Final check: every screw to the torque printed on the device (2.8 Nm for Hager MYN). Then the measurements with the instrument and the T button of each RCD.'],w:'all'});
const J={id:'panel',panel:1,sp:4.4,parts,ext,wires:W,steps:st,n:{it:'Il mio quadro',en:'My panel'},q:['Ogni filo del quadro che hai scelto, con il suo morsetto.','Every wire of the panel you chose, with its terminal.'],plan:p};
J.con=S=>[...parts.flatMap(q=>q.sw?q.sw(S):[]),...(met?[['met.2','met.4',1],['met.1','met.3',1]]:[]),...(parts.some(q=>q.id=='con')?[['con.1','con.2',S.go!==0],['con.3','con.4',S.go!==0]]:[])];
J.load=S=>ext.filter(e=>e.kind=='cable').map(e=>[e.id,e.id+'.L',e.id+'.N']);J.s0={go:1};J.acts=gs.map(g=>['r'+g,['Guasto su '+I.find(i=>i.g==g).it,'Fault on '+I.find(i=>i.g==g).en],S=>({trip:['r'+g]})]);
J.say=(S,sim)=>{const off=Object.values(sim.on).filter(x=>!x).length,n=Object.keys(sim.on).length;return S.trip||off?[`${n-off} linee accese su ${n}. Il resto della casa continua.`,`${n-off} lines on out of ${n}. The rest of the home carries on.`]:[`${n} linee, tutte accese. Tocca un interruttore per abbassarlo.`,`${n} lines, all on. Tap a breaker to lower it.`]};
J.err=['Due neutri di gruppi diversi sullo stesso morsetto: scattano due salvavita insieme.','Two neutrals from different groups on the same terminal: two RCDs trip together.'];J.note=['Per leggere bene i fili le file sono più distanti che nella realtà, e ogni salvavita ha la sua fila. Il quadro vero è nella pagina Il quadro.','To make the wires readable the rows are further apart than in reality, and each RCD has its own row. The real panel is on the Panel page.'];J.doc=[...['line','spd','meter','bell'].flatMap(k=>JOBS().find(j=>j.id==k).doc),['Hager, CEI 64-8','https://hager.com/it/formazione-e-supporto/normative/norma-cei-64-8-impianti-elettrici-residenziali']];return J}
