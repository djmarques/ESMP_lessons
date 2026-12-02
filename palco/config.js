/* palco/config.js — ligação ao Firebase (projeto «esmp-lessons») e tamanho do palco.
   ---------------------------------------------------------------------
   Estes valores NÃO são segredos: o Firebase foi feito para os ter em páginas
   públicas. Quem protege os dados são as regras da base de dados (separador
   «Rules» do Realtime Database): toda a gente lê o ramo «live», só a conta
   Google do professor escreve nele. O endereço de email do professor está
   nas regras, não aqui.
   A linha measurementId (Google Analytics) ficou de fora de propósito: esta
   página não regista visitas. */
window.PALCO_CONFIG = {
  firebase: {
    apiKey: 'AIzaSyBQvUP6sak3zJ0VlQbB_6TRDTIE4s8W1pk',
    authDomain: 'esmp-lessons.firebaseapp.com',
    databaseURL: 'https://esmp-lessons-default-rtdb.europe-west1.firebasedatabase.app',
    projectId: 'esmp-lessons',
    appId: '1:432087118117:web:8cc6636374ed50c9c5aacc'
  },
  // versão da biblioteca do Firebase carregada de www.gstatic.com
  versao: '13.4.0',
  // tamanhos do palco (largura × altura, em píxeis de página). O primeiro é o de origem.
  // Um palco mais pequeno dá letras maiores no projetor; um maior mostra mais de cada slide.
  formatos: [
    { nome: 'Normal · 16:9', w: 1280, h: 720 },
    { nome: 'Largo · 16:9', w: 1600, h: 900 },
    { nome: 'Projetor 16:10', w: 1280, h: 800 },
    { nome: 'Projetor 4:3', w: 1024, h: 768 }
  ]
};
