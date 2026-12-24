/* Langues : FR, EN, Fang (le texte manquant retombe sur le français) */
const TXT={
fr:{j_lune:"J'AI LA LUNE",j_mars:"J'AI MARS",j_lointain:"J'AI L'ESPACE LOINTAIN",quizT:"Le Quiz",carteInv:"Carte Inventaire",mission:"MISSION",dl_lune:"DÉCOUVERTE LUNAIRE",dl_mars:"DÉCOUVERTE MARTIENNE",dl_lointain:"EXPLORATION LOINTAINE",coll_titre:"Collection de Cartes",felic_lune:"FÉLICITATIONS ! TOUTES LES MISSIONS LUNAIRES SONT COMPLÈTES !",felic_mars:"FÉLICITATIONS ! TOUTES LES MISSIONS MARTIENNES SONT COMPLÈTES !",felic_lointain:"FÉLICITATIONS ! LA MISSION LOINTAINE EST COMPLÈTE !",felic_tous:"FÉLICITATIONS ! TOUTES LES CARTES SONT OBTENUES !",prog:"cartes obtenues : continue l'exploration !",ruban:"TABLEAU D'HONNEUR : MES CARTES",ruban_ok:"TABLEAU D'HONNEUR : TOUTES LES CARTES OBTENUES",depliant:"VOIR LE DÉPLIANT COMPLET DU GRAND EXPLORATEUR",suite:"Continuer",valide:"Validé",lointain:"Espace interstellaire",echelle:"Tailles et distances non à l'échelle",sites:"Chaque sentinelle est à l'endroit exact où l'objet repose.",c_lune:"La Lune",c_mars:"Mars",c_lointain:"Espace interstellaire",choix:"Choisis une mission :",voir:"Voir sur la carte",bonne:"La bonne réponse :",retry:"Réessayer",fin:"Incroyable ! Tu as récupéré tous les trésors oubliés de la NASA. Tu es un véritable Archiviste et protecteur des étoiles !",p_sun:"Soleil",p_mercury:"Mercure",p_venus:"Vénus",p_earth:"Terre",p_moon:"Lune",p_mars:"Mars",p_jupiter:"Jupiter",p_saturn:"Saturne",p_neptune:"Neptune",p_uranus:"Uranus",titre:"Abandonnés mais pas oubliés",sous:"Quel type d'explorateur es-tu ?",jr:"Explorateurs Juniors",jra:"(5-12 ans)",jrb:"C'est parti !",at:"Atlas NASA",ata:"(archives des missions · dès 12 ans)",atb:"Retour à l'atlas",ar:"Archivistes Spatiaux",ara:"(12-17 ans)",arb:"Commencer",
 accueil:"Accueil",journal:"Journal de bord",quiz:"Quiz",cartes:"Cartes",salut:"MBOLO ! Je suis IVORA, ton guide. Trouve les points lumineux sur la Lune et sur Mars.",
 premier:"Clique d'abord sur un point qui clignote.",vrai:"Vrai !",faux:"Faux !",bravo:"Bravo !",rate:"Pas tout à fait.",fermer:"Fermer",collection:"La Collection",
 badge:"Badge gagné !",gagne:"Gagné ! Tu as trouvé tous les trésors oubliés. Mission réussie !",parti:"C'est parti !",tous:"Tous",
 arTitre:"Les archives du Système solaire",arIntro:"Depuis les années 1960, la NASA a laissé du matériel sur la Lune, sur Mars et dans l'espace lointain. Certains rovers et instruments ont terminé leur mission, des sondes s'éloignent encore de la Terre. Raconte leur histoire.",
 difficulte:"Difficulté",sujets:"Sujets"},
en:{j_lune:"I'VE GOT THE MOON",j_mars:"I'VE GOT MARS",j_lointain:"I'VE GOT DEEP SPACE",quizT:"The Quiz",carteInv:"Inventory Card",mission:"MISSION",dl_lune:"LUNAR DISCOVERY",dl_mars:"MARTIAN DISCOVERY",dl_lointain:"DEEP SPACE EXPLORATION",coll_titre:"Card Collection",felic_lune:"CONGRATULATIONS! ALL LUNAR MISSIONS ARE COMPLETE!",felic_mars:"CONGRATULATIONS! ALL MARTIAN MISSIONS ARE COMPLETE!",felic_lointain:"CONGRATULATIONS! THE DEEP SPACE MISSION IS COMPLETE!",felic_tous:"CONGRATULATIONS! ALL CARDS ARE COLLECTED!",prog:"cards collected: keep exploring!",ruban:"HONOR BOARD: MY CARDS",ruban_ok:"HONOR BOARD: ALL CARDS OBTAINED",depliant:"SEE THE FULL FOLD-OUT OF THE GREAT EXPLORER",suite:"Continue",valide:"Validated",lointain:"Interstellar space",echelle:"Sizes and distances not to scale",sites:"Each sentinel sits at the exact spot where the object rests.",c_lune:"The Moon",c_mars:"Mars",c_lointain:"Interstellar space",choix:"Choose a mission:",voir:"See on the map",bonne:"The right answer:",retry:"Try again",fin:"Incredible! You recovered all of NASA's forgotten treasures. You are a true Archivist and protector of the stars!",p_sun:"Sun",p_mercury:"Mercury",p_venus:"Venus",p_earth:"Earth",p_moon:"Moon",p_mars:"Mars",p_jupiter:"Jupiter",p_saturn:"Saturn",p_neptune:"Neptune",p_uranus:"Uranus",titre:"Abandoned but not forgotten",sous:"What kind of explorer are you?",jr:"Junior Explorers",jra:"(ages 5-12)",jrb:"Let's go!",at:"NASA Atlas",ata:"(mission archives · ages 12+)",atb:"Back to the atlas",ar:"Space Archivists",ara:"(ages 12-17)",arb:"Start",
 accueil:"Home",journal:"Logbook",quiz:"Quiz",cartes:"Cards",salut:"MBOLO! I'm IVORA, your guide. Find the glowing dots on the Moon and on Mars.",
 premier:"First, click a blinking dot.",vrai:"True!",faux:"False!",bravo:"Well done!",rate:"Not quite.",fermer:"Close",collection:"The Collection",
 badge:"Badge earned!",gagne:"You win! You found every forgotten treasure. Mission complete!",parti:"Off we go!",tous:"All",
 arTitre:"Archives of the Solar System",arIntro:"Since the 1960s, NASA has left equipment on the Moon, on Mars and in deep space. Some rovers and instruments have finished their missions, and probes are still drifting away from Earth. Tell their story.",
 difficulte:"Difficulty",sujets:"Topics"},
fang:{titre:"Bi Ntsin Mbe Bi Nga Fo",sous:"Wa ne mine mfa ?",accueil:"Mfa",quiz:"Quiz",cartes:"Cartes",parti:"Tsogo !"}
};
let LANG=localStorage.getItem('lang')||'fr';
function t(k){return (TXT[LANG]&&TXT[LANG][k])||TXT.fr[k]||k}
function appliquer(){
  document.documentElement.lang=LANG==='fang'?'fr':LANG;
  document.querySelectorAll('[data-i18n]').forEach(e=>e.textContent=t(e.dataset.i18n));
  document.querySelectorAll('.lang').forEach(b=>b.setAttribute('aria-pressed',b.dataset.l===LANG));
  document.dispatchEvent(new Event('langue'));
}
function choisirLangue(l){LANG=l;localStorage.setItem('lang',l);appliquer()}
/* Son : petits bips WebAudio, aucun fichier nécessaire */
let SON=localStorage.getItem('son')!=='off',_ac;
function bip(f=660,d=.12){if(!SON)return;try{_ac=_ac||new AudioContext();const o=_ac.createOscillator(),g=_ac.createGain();
  o.frequency.value=f;g.gain.value=.08;g.gain.exponentialRampToValueAtTime(.0001,_ac.currentTime+d);o.connect(g);g.connect(_ac.destination);o.start();o.stop(_ac.currentTime+d)}catch(e){}}
function basculerSon(){SON=!SON;localStorage.setItem('son',SON?'on':'off');document.querySelectorAll('.son').forEach(b=>b.textContent=SON?'🔊':'🔇');bip()}
document.addEventListener('DOMContentLoaded',()=>{
  document.querySelectorAll('.lang').forEach(b=>b.addEventListener('click',()=>choisirLangue(b.dataset.l)));
  document.querySelectorAll('.son').forEach(b=>{b.textContent=SON?'🔊':'🔇';b.addEventListener('click',basculerSon)});
  appliquer();
});
