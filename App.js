import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, ScrollView, TextInput, StyleSheet, Linking } from 'react-native';

const SERVEUR_URL = "https://petit-chef-bot.onrender.com";
const APP_ID_META = "1922312782263729";
const GESTIONNAIRE_NOM = "njoumba";
const GESTIONNAIRE_MDP = "admin";

const DARK = '#0A2540';
const CARD = '#132F52';
const BORDER = '#1E4A7A';
const GREEN = '#25D366';
const GREY = '#A8C0D8';

function LogoRobot({ taille = 90 }) {
  return (
    <View style={{ width: taille, height: taille, borderRadius: taille / 2, backgroundColor: '#3DDC9A', alignItems: 'center', justifyContent: 'center', alignSelf: 'center', overflow: 'hidden' }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', width: taille * 0.45 }}>
        <View style={{ width: 4, height: 10, backgroundColor: '#fff', borderRadius: 2 }} />
        <View style={{ width: 4, height: 10, backgroundColor: '#fff', borderRadius: 2 }} />
      </View>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', width: taille * 0.45, marginTop: -8 }}>
        <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: '#fff' }} />
        <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: '#fff' }} />
      </View>
      <View style={{ width: taille * 0.68, height: taille * 0.45, backgroundColor: '#fff', borderRadius: 18, alignItems: 'center', justifyContent: 'center', marginTop: 2 }}>
        <View style={{ width: taille * 0.54, height: taille * 0.34, backgroundColor: '#0A2540', borderRadius: 14, alignItems: 'center', justifyContent: 'center' }}>
          <Text style={{ color: '#fff', fontSize: taille * 0.20, fontWeight: 'bold' }}>OO</Text>
        </View>
      </View>
      <View style={{ width: taille * 0.68, height: taille * 0.22, backgroundColor: '#fff', borderRadius: 14, marginTop: 4, alignItems: 'center', justifyContent: 'center' }}>
        <View style={{ width: taille * 0.14, height: taille * 0.14, borderRadius: taille * 0.07, backgroundColor: '#3DDC9A' }} />
      </View>
    </View>
  );
}

async function demanderAuServeur(messageClient, nomClient) {
  try {
    const res = await fetch(SERVEUR_URL + '/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: messageClient, nom: nomClient })
    });
    const data = await res.json();
    return data.reponse || "Merci, la patronne te repond tres vite.";
  } catch(e) {
    return "Merci, j ai bien recu, la patronne te repond dans un instant.";
  }
}

export default function App() {
  const [ecran, setEcran] = useState('accueil');
  const [nom, setNom] = useState('');
  const [mdp, setMdp] = useState('');
  const [numero, setNumero] = useState('');
  const [ville, setVille] = useState('');
  const [pays, setPays] = useState('');
  const [botActif, setBotActif] = useState(true);
  const [whatsappConnecte, setWhatsappConnecte] = useState(false);
  const [compteSauvegarde, setCompteSauvegarde] = useState(null);
  const [erreur, setErreur] = useState('');
  const [jeSuisLa, setJeSuisLa] = useState(false);
  const [listeConversations, setListeConversations] = useState([]);
  const [conversationActive, setConversationActive] = useState('');
  const [messages, setMessages] = useState([]);
  const [maReponse, setMaReponse] = useState('');
  const [stats, setStats] = useState({ total: 0, auto: 0, temps: '0s' });

  // VERIFIE EN ARRIERE-PLAN SI DEJA CONNECTE
  useEffect(() => {
    async function verifierConnexion() {
      try {
        const res = await fetch(SERVEUR_URL + '/status?numero=' + numero);
        const data = await res.json();
        if (data.connecte) setWhatsappConnecte(true);
      } catch(e) {}
    }
    if (numero) verifierConnexion();
  }, [numero]);

  function sauvegarderCompte() {
    setCompteSauvegarde({ nom: nom, mdp: mdp, numero: numero, ville: ville, pays: pays });
  }

  function seConnecter() {
    setErreur('');
    if (nom.toLowerCase() === GESTIONNAIRE_NOM && mdp === GESTIONNAIRE_MDP) { setEcran('dashboard'); return; }
    if (nom && mdp.length >= 4) { setEcran('userHome'); return; }
    setErreur('Mets ton nom et ton mot de passe, min 4 caracteres.');
  }

  function sinscrire() {
    if (nom && numero.length >= 9 && mdp.length >= 4) {
      sauvegarderCompte();
      setEcran('userHome');
    }
  }

  // CONNEXION REELLE META - EN ARRIERE-PLAN
  // Ca ouvre Meta, tu autorises, Meta renvoie au serveur, le serveur te marque connecte
  // Toi tu restes dans l appli, le reste se passe en arriere-plan
  function connecterWhatsApp() {
    if (!numero) { setErreur('Mets ton numero WhatsApp Business d abord'); return; }
    setErreur('');
    const urlMeta = "https://www.facebook.com/v21.0/dialog/oauth?client_id=" + APP_ID_META + "&redirect_uri=" + SERVEUR_URL + "/auth/callback&scope=whatsapp_business_messaging,whatsapp_business_management&response_type=code&state=" + numero;
    Linking.openURL(urlMeta);
  }

  async function jeSuisLaMaintenant() {
    setJeSuisLa(true);
    setBotActif(false);
    try {
      await fetch(SERVEUR_URL + '/mode', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ numeroBot: numero, mode: 'veille' }) });
    } catch(e) {}
  }

  async function jeParsMaintenant() {
    setJeSuisLa(false);
    setBotActif(true);
    try {
      await fetch(SERVEUR_URL + '/mode', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ numeroBot: numero, mode: 'bot' }) });
    } catch(e) {}
  }

  async function chargerConversations() {
    try {
      const res = await fetch(SERVEUR_URL + '/conversations?numero=' + numero);
      const data = await res.json();
      if (data.conversations) setListeConversations(data.conversations);
      if (data.stats) setStats(data.stats);
    } catch(e) {}
  }

  function ajouterConversationSiNouveau(nomClient, dernierMessage) {
    const existe = listeConversations.find((c) => c.nom === nomClient);
    if (!existe) setListeConversations([...listeConversations, { nom: nomClient, last: dernierMessage, statut: 'IA - Repondu' }]);
  }

  async function repondreMoiMeme() {
    if (!maReponse || !conversationActive) return;
    const m = maReponse;
    setMaReponse('');
    setMessages([...messages, { qui: 'Moi', txt: m }]);
    try {
      await fetch(SERVEUR_URL + '/send', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ numeroBot: numero, numeroClient: conversationActive, message: m, par: 'moi' }) });
    } catch(e) {}
  }

  async function testerBot() {
    if (!maReponse) return;
    const m = maReponse;
    setMaReponse('');
    setMessages([...messages, { qui: 'Vous', txt: m }]);
    const rep = await demanderAuServeur(m, nom);
    setMessages((prev) => [...prev, { qui: 'Petit Chef', txt: rep }]);
    ajouterConversationSiNouveau(nom || 'Client test', m);
  }

  if (ecran === 'accueil') {
    return (
      <View style={s.center}>
        <LogoRobot taille={110} />
        <Text style={s.logo}>PETIT CHEF BOT</Text>
        <Text style={s.sous}>WhatsApp Business Automatisation</Text>
        <Text style={s.sous}>Secretaire virtuel - Prive uniquement</Text>
        {compteSauvegarde ? <Text style={s.vert}>Compte sauvegarde : {compteSauvegarde.nom}</Text> : null}
        <TouchableOpacity style={s.btn} onPress={() => setEcran('choix')}><Text style={s.btnTxt}>DEMARRER</Text></TouchableOpacity>
      </View>
    );
  }

  if (ecran === 'choix') {
    return (
      <View style={s.center}>
        <LogoRobot taille={110} />
        <Text style={s.logo}>PETIT CHEF BOT</Text>
        <Text style={s.sous}>Connexion / Inscription</Text>
        <TouchableOpacity style={s.btn} onPress={() => setEcran('login')}><Text style={s.btnTxt}>CONNEXION</Text></TouchableOpacity>
        <TouchableOpacity style={s.btn2} onPress={() => setEcran('inscription')}><Text style={s.btnTxt}>S INSCRIRE</Text></TouchableOpacity>
        <TouchableOpacity onPress={() => setEcran('accueil')}><Text style={s.link}>Retour accueil</Text></TouchableOpacity>
      </View>
    );
  }

  if (ecran === 'login') {
    return (
      <View style={s.center}>
        <LogoRobot taille={80} />
        <Text style={s.logo}>Connexion</Text>
        <Text style={s.label}>Nom</Text>
        <TextInput style={s.input} placeholder="Ton nom" value={nom} onChangeText={setNom} />
        <Text style={s.label}>Mot de passe</Text>
        <TextInput style={s.input} placeholder="Ton mot de passe" secureTextEntry value={mdp} onChangeText={setMdp} />
        {erreur ? <Text style={s.rouge}>{erreur}</Text> : null}
        <TouchableOpacity style={s.btn} onPress={seConnecter}><Text style={s.btnTxt}>Se connecter</Text></TouchableOpacity>
        <TouchableOpacity onPress={() => setEcran('choix')}><Text style={s.link}>Retour</Text></TouchableOpacity>
      </View>
    );
  }

  if (ecran === 'inscription') {
    return (
      <ScrollView contentContainerStyle={s.center}>
        <LogoRobot taille={80} />
        <Text style={s.logo}>S inscrire</Text>
        <Text style={s.label}>Ton Nom</Text>
        <TextInput style={s.input} placeholder="Ton nom" value={nom} onChangeText={setNom} />
        <Text style={s.label}>Numero WhatsApp</Text>
        <TextInput style={s.input} placeholder="Ton numero WhatsApp" keyboardType="phone-pad" value={numero} onChangeText={setNumero} />
        <Text style={s.label}>Mot de passe</Text>
        <TextInput style={s.input} placeholder="Mot de passe min 4" secureTextEntry value={mdp} onChangeText={setMdp} />
        <Text style={s.label}>Ville</Text>
        <TextInput style={s.input} placeholder="Ta ville" value={ville} onChangeText={setVille} />
        <Text style={s.label}>Pays</Text>
        <TextInput style={s.input} placeholder="Ton pays" value={pays} onChangeText={setPays} />
        <TouchableOpacity style={s.btn} onPress={sinscrire}><Text style={s.btnTxt}>S inscrire</Text></TouchableOpacity>
        <TouchableOpacity onPress={() => setEcran('choix')}><Text style={s.link}>Retour</Text></TouchableOpacity>
      </ScrollView>
    );
  }

  if (ecran === 'userHome') {
    return (
      <View style={s.center}>
        <LogoRobot taille={80} />
        <Text style={s.logo}>Bonjour {nom}</Text>
        <Text style={s.sous}>Compte sauvegarde</Text>
        <Text style={s.sous}>Numero : {numero}</Text>
        <Text style={s.sous}>Ville : {ville} Pays : {pays}</Text>
        <TouchableOpacity style={s.btn} onPress={() => setEcran('connectWhatsApp')}><Text style={s.btnTxt}>Connecter WhatsApp Business</Text></TouchableOpacity>
        <TouchableOpacity style={s.btn2} onPress={() => setEcran('dashboard')}><Text style={s.btnTxt}>Aller au Tableau de bord</Text></TouchableOpacity>
      </View>
    );
  }

  if (ecran === 'connectWhatsApp') {
    return (
      <ScrollView contentContainerStyle={s.center}>
        <LogoRobot taille={80} />
        <Text style={s.logo}>Connecter WhatsApp</Text>
        <Text style={s.sous}>Association via Meta - En arriere-plan</Text>
        <Text style={s.label}>Numero WhatsApp Business</Text>
        <TextInput style={s.input} placeholder="Ton numero WhatsApp Business" keyboardType="phone-pad" value={numero} onChangeText={setNumero} />
        {erreur ? <Text style={s.rouge}>{erreur}</Text> : null}
        <TouchableOpacity style={s.btn} onPress={connecterWhatsApp}><Text style={s.btnTxt}>CONNECTE TON WHATSAPP</Text></TouchableOpacity>
        <Text style={s.sous}>Mode : Prive uniquement</Text>
        <Text style={s.sous}>Groupes ignores - Ne lit pas, ne repond pas</Text>
        <Text style={s.sous}>Pas de role fixe - Il s adapte a tout</Text>
        <TouchableOpacity style={s.btn2} onPress={() => setEcran('dashboard')}><Text style={s.btnTxt}>Aller au Tableau de bord</Text></TouchableOpacity>
        <TouchableOpacity onPress={() => setEcran('dashboard')}><Text style={s.link}>Retour tableau de bord</Text></TouchableOpacity>
      </ScrollView>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: DARK }}>
      <ScrollView style={s.container}>
        <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 12, paddingTop: 40 }}>
          <LogoRobot taille={44} />
          <View style={{ flex: 1, marginLeft: 10 }}>
            <Text style={{ fontSize: 18, fontWeight: 'bold', color: '#fff' }}>PETIT CHEF BOT</Text>
            <Text style={{ color: GREY, fontSize: 11 }}>WhatsApp Business Automatisation</Text>
          </View>
        </View>
        <Text style={s.logo}>Bonjour {nom}</Text>
        <Text style={s.sous}>WhatsApp : {numero} - {whatsappConnecte ? 'Connecte' : 'Non connecte'}</Text>
        <View style={s.card}>
          <Text style={s.cardTitre}>LE JEU - QUI REPOND ?</Text>
          {jeSuisLa ? <Text style={s.rouge}>TU ES LA - Bot en veille, c est toi qui reponds</Text> : <Text style={s.vert}>TU ES ABSENT - Bot actif, c est lui qui repond</Text>}
          <TouchableOpacity style={s.btn} onPress={jeSuisLaMaintenant}><Text style={s.btnTxt}>JE SUIS LA - Bot en veille</Text></TouchableOpacity>
          <TouchableOpacity style={s.btn2} onPress={jeParsMaintenant}><Text style={s.btnTxt}>JE PARS - Bot reprend</Text></TouchableOpacity>
          <Text style={s.sous}>Bot Actif : {botActif ? 'OUI' : 'NON'}</Text>
          <Text style={s.sous}>Mode : Prive uniquement</Text>
          <Text style={s.sous}>Groupes ignores</Text>
        </View>
        <View style={s.card}>
          <Text style={s.cardTitre}>CONVERSATIONS PRIVEES</Text>
          <Text style={s.sous}>Tableau qui varie en fonction de l utilisateur</Text>
          {listeConversations.length === 0 ? <Text style={s.sous}>Aucune conversation pour le moment. Quand quelqu un t ecrit en prive, il apparait ici.</Text> : listeConversations.map((c, i) => (
            <TouchableOpacity key={i} onPress={() => { setConversationActive(c.nom); setMessages([{ qui: c.nom, txt: c.last }]); }}>
              <Text style={s.blanc}>{c.nom} - {c.statut} - Prive</Text>
              <Text style={s.sous}>{c.last}</Text>
            </TouchableOpacity>
          ))}
          <TouchableOpacity style={s.btn2} onPress={chargerConversations}><Text style={s.btnTxt}>ACTUALISER</Text></TouchableOpacity>
        </View>
        {conversationActive !== '' ? (
          <View style={s.card}>
            <Text style={s.cardTitre}>Conversation : {conversationActive} - Prive</Text>
            {messages.map((c, i) => <Text key={i} style={s.blanc}>{c.qui} : {c.txt}</Text>)}
            <TextInput style={s.input} placeholder="Ecris ta reponse ici..." value={maReponse} onChangeText={setMaReponse} />
            <TouchableOpacity style={s.btn} onPress={repondreMoiMeme}><Text style={s.btnTxt}>JE REPONDS MOI MEME</Text></TouchableOpacity>
            <TouchableOpacity style={s.btn2} onPress={testerBot}><Text style={s.btnTxt}>TESTER BOT VIA SERVEUR</Text></TouchableOpacity>
          </View>
        ) : null}
        <View style={{ height: 60 }} />
        <View style={s.card}>
          <Text style={s.cardTitre}>ANALYTIQUES - LOIN EN BAS</Text>
          <Text style={s.blanc}>{stats.total} Messages - {stats.auto} pourcent Automatise - {stats.temps} Reponse</Text>
          <Text style={s.sous}>Chiffres reels de ton utilisation, pas des exemples.</Text>
        </View>
        <View style={{ height: 100 }} />
      </ScrollView>
      <View style={s.bas}>
        <TouchableOpacity style={s.btn} onPress={connecterWhatsApp}><Text style={s.btnTxt}>CONNECTE TON WHATSAPP</Text></TouchableOpacity>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  center: { flex: 1, justifyContent: 'center', padding: 20, backgroundColor: DARK },
  container: { flex: 1, padding: 16, backgroundColor: DARK },
  logo: { fontSize: 24, fontWeight: 'bold', textAlign: 'center', color: '#fff', marginVertical: 10 },
  sous: { color: GREY, textAlign: 'center', marginVertical: 2 },
  vert: { color: '#7BE8A8', textAlign: 'center', marginVertical: 5 },
  rouge: { color: '#FF6B6B', textAlign: 'center', marginVertical: 5 },
  blanc: { color: '#fff', marginVertical: 4 },
  label: { fontWeight: 'bold', marginTop: 14, color: '#fff' },
  input: { borderWidth: 1, borderColor: '#2A4A6B', borderRadius: 12, padding: 12, marginTop: 6, backgroundColor: CARD, color: '#fff', width: '100%' },
  btn: { backgroundColor: GREEN, padding: 14, borderRadius: 14, marginTop: 12, alignItems: 'center', width: '100%' },
  btn2: { backgroundColor: CARD, padding: 14, borderRadius: 14, marginTop: 10, alignItems: 'center', borderWidth: 1, borderColor: BORDER, width: '100%' },
  btnTxt: { color: '#fff', fontWeight: 'bold', textAlign: 'center', fontSize: 15 },
  link: { marginTop: 14, color: GREEN, textAlign: 'center' },
  card: { backgroundColor: CARD, padding: 14, borderRadius: 14, marginVertical: 8, borderWidth: 1, borderColor: BORDER },
  cardTitre: { color: '#fff', fontWeight: 'bold', marginBottom: 8 },
  bas: { backgroundColor: DARK, padding: 12, borderTopWidth: 1, borderTopColor: BORDER }
});
