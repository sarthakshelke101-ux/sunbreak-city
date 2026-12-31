export const contracts=[
 {
 name:'Cash in Transit',area:'Ocean Drive',client:'Mara',fee:3200,spawn:[2.42,68,0],onFoot:true,tone:'#ff637a',
 briefing:'The Kings took our payroll. Get their armored truck past the cops and into my garage in Miramar.',
 stages:[[1,48,'Take out the truck guards','fight'],[2,42,'Steal the armored truck','truck'],[0,0,'Lose the police','escape'],[-100,100,'Deliver the armored truck','handoff']]
 },
 {
 name:'Dead Air',area:'North Hills',client:'Ivo',fee:4100,spawn:[-250,-321,0],onFoot:true,tone:'#4fe0ee',
 briefing:'The Kings are listening in on us. Knock out the three uplinks, grab the data drive and get to the coast before their backup does.',
 stages:[[-250,-350,'Shoot the three uplinks','jam'],[-250,-352,'Collect the data on foot','foot'],[0,-300,'Race to North Beach','gate',57]]
 },
 {
 name:'Last Call',area:'South Beach',client:'Sol',fee:5250,spawn:[3.3,277,0],onFoot:true,tone:'#ffbf4e',
 briefing:'My driver is pinned down by the old beach club. Hold off three waves, pick her up and get her back to Palm Heights.',
 stages:[[4,271,'Defend the driver','defend'],[4,271,'Stop beside the driver','rescue'],[-300,300,'Drive her to Palm Heights','escort']]
 },
 {
 name:'Rolling Thunder',area:'The Docks',client:'Ivo',fee:6300,spawn:[-597.7,320,0],onFoot:false,tone:'#4fe0ee',
 briefing:'Chase down the purple car. Shoot from your window to stop it, grab the case on foot and shake the patrols.',
 stages:[[-598,208,'Destroy the getaway car','chase',105],[0,0,'Grab the dropped case','grab'],[0,0,'Evade the patrols','escape'],[-400,100,'Return to the lockup','any']]
 },
 {
 name:'The Vault',area:'West End',client:'Mara',fee:9200,spawn:[-450,-22,0],onFoot:true,tone:'#ff637a',
 briefing:'The Kings turned the old exchange into their private vault. Clear the courtyard, crack the safe, then make a five-star getaway.',
 stages:[[-450,-47,'Clear the vault guards','fight'],[-450,-52,'Stand by the vault to open it','safe'],[-450,-52,'Hold off the reinforcements','hold'],[-450,-51,'Grab the gold on foot','bullion'],[0,0,'Escape five stars','escape'],[-200,0,'Get the gold to Midtown','drive']]
 }
]
