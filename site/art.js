// Painted cards. Every card is a frame, a picture behind its window, and text sized from the card's width (--c).
{
const RK=v=>({11:'J',12:'Q',13:'K',14:'A'})[v]||String(v), PIP={S:'♠',C:'♣',D:'♦',H:'♥'}, KIND={S:'Undead',C:'Beast',D:'Weapon',H:'Potion'};
const NAME={S:['Bone Rat','Cave Bat','Fire Skull','Dead Hand','Lost Ghost','Zombie','Bone Archer','Chained Wraith','Gargoyle','Reaper','Banshee Queen','Death Knight','Bone Dragon'],
C:['Wart Toad','Moss Spider','Moss Wolf','Horn Beetle','Pit Viper','Tusk Boar','Snapjaw','One-Eyed Bear','Swamp Troll','Redcap Goblin','Serpent Queen','Elder Treant','Green Dragon'],
D:['Bone Shiv','Iron Dagger','Hand Axe','Short Sword','Falchion','Spiked Mace','Longsword','Battle Axe','Rune Blade'],
H:['Dregs','Blood Jug','Red Flask','Waterskin','Tincture','Charm Vial','Spiral Tonic','Heart Flask','Royal Elixir']};
const name=c=>NAME[c.s][c.v-2], pic=c=>`img/6e4fc4b1/${c.s}${c.v>10?RK(c.v):c.v}.webp`, isM=c=>c.s==='S'||c.s==='C';
const line=c=>isM(c)?`Deals <b>${c.v}</b> damage`:c.s==='D'?`Blocks <b>${c.v}</b> damage`:`Heals <b>${c.v}</b> health`;
function face(c){const n=name(c);return `<span class="face k${c.s}"><i class="win"><img src="${pic(c)}" alt="" draggable="false" decoding="async"></i><i class="fr"></i><b class="gem${c.v===10?' ten':''}">${RK(c.v)}</b><b class="nm${n.length>11?' long':''}">${n}</b><b class="ty">${PIP[c.s]}\uFE0E ${KIND[c.s]}</b><span class="tx">${line(c)}</span></span>`}
const BACK='<span class="back"></span>';
window.CARDART={face,BACK,name,pic,PAL:{},ART:{}};
}
