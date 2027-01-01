"""🗣️ A voz dos NPCs (31/12, o Rone: "dar voz aos npc que nem o marvin das quest de classe").
   Duas partes, para refazer o acabamento sem precisar do programa de voz:
   1) a fala crua, dita pelo Kokoro (programa livre, licença Apache), fica em scripts/som/vozes/<npc>_<fala>_<parte>.wav
        python -m venv /tmp/voz/amb && /tmp/voz/amb/bin/pip install kokoro-onnx soundfile scipy numpy
        kokoro-v1.0.onnx e voices-v1.0.bin: página oficial do kokoro-onnx no GitHub (releases, model-files-v1.1), em /tmp/voz/modelo
        /tmp/voz/amb/bin/python scripts/som/voz_npc.py fala morvan
   2) o acabamento (idade, rouquidão, alto-falante do celular) vira um mp3 por fala
        /tmp/voz/amb/bin/python scripts/som/voz_npc.py pronta morvan        ->  3d/som/npc/morvan_*.mp3 e a lista 3d/som/npcs.js (o jogo toca pelo 3d/voz_npc.js)
   31/12, 20:44: o Rone ouviu a curandeira e reprovou ("tudo o que tem acento eles não sabem falar direito", "a entonação ta horrível"). Causa, medida na gravação: um terço da voz era
   de uma americana (af_heart), o Kokoro recebia "t/d" chiado e ditongo partidos em dois sons, e a sílaba forte do fim ("vo-CÊ") saía fraca, rouca e com a vogal errada. Quem tem 'st' é dito
   por outro programa livre, o Supertonic 3 (modelo OpenRAIL-M, pode em jogo vendido), que lê o texto com acento direto e fala com melodia de gente:
        sherpa-onnx-supertonic-3-tts-int8-2026-05-11.tar.bz2, da página oficial do sherpa-onnx no GitHub (releases, tts-models), em /tmp/voz/novas; pip install sherpa-onnx
   O acabamento dele é leve (limpo()): nada de fita, tremor nem rouquidão. Não usar as vozes dii e miro do Piper: a licença proíbe uso comercial.
   As frases nunca têm o nome do jogador. NPC novo = uma entrada em NPCS, com outra mistura de vozes."""
import json, os, subprocess, sys
import numpy as np
from scipy import signal
SR = 44100; A = os.path.dirname(os.path.abspath(__file__)); CRU = A + '/vozes'; MOD = os.environ.get('KOKORO', '/tmp/voz/modelo')
NPCS = {
    'morvan': {
        'voz': {'pm_santa': .6, 'am_onyx': .4}, 'ritmo': .90, 'fita': .93, 'treme': .011, 'rouco': .13, 'sopro': .07,
        'falas': {   # cada pedaço: (texto, segundos de silêncio depois[, ritmo próprio])
            # 31/12, o Rone: "uma fala pra cada evolução, uma frase de sabedoria pra começar e quando termina ele dá uns parabéns do seu jeito".
            # sabN = quando oferece a provação da evolução N; parN = quando ela termina. Servem para os seis heróis (sem "ele" nem "ela"). Criadas para o jogo, não estão no livro.
            'sab1': [('Força, todo mundo quer.', .4), ('A prova, quase ninguém.', 0)],
            'par1': [('Muitos entram na Torre.', .4), ('Poucos voltam para me contar. Bom começo.', 0)],
            'sab2': [('Na primeira vez, bastou coragem.', .4), ('Agora eu quero ver paciência.', 0)],
            'par2': [('Já não pergunto se você aguenta.', .45), ('Eu vi daqui.', 0)],
            'sab3': [('Quem chega ao topo tem dois caminhos:', .35), ('parar, ou começar de novo.', 0)],
            'par3': [('O Ciclo cobrou tudo, e você pagou.', .45), ('Agora vem a parte mais difícil:', .4), ('aprender a soltar.', 0)],
            'sab4': [('Quem nasceu duas vezes não precisa ter medo dos mortos.', 0)],
            'par4': [('Você desceu entre os mortos e voltou com mais vida.', .45), ('Tem o meu respeito.', 0)],
            'sab5': [('O sino só assusta quem fica esperando a próxima badalada.', 0)],
            'par5': [('O sétimo sino se calou.', .45), ('Que silêncio bom você me deu.', 0)],
            'sab6': [('Coroa nenhuma ensina um rei a hora de parar.', .45), ('Aprenda com o erro dele.', 0)],
            'par6': [('Você derrubou um rei e deixou a coroa no chão.', .45), ('Gostei disso.', 0)],
            'sab7': [('Toda cinza já foi alguém que lutou.', .45), ('Pise com respeito.', 0)],
            'par7': [('Você voltou com cinza nas botas e a cabeça erguida.', .45), ('Muito bem.', 0)],
            'sab8': [('Só aprende a voar quem já se machucou subindo.', 0)],
            'par8': [('Eu guardo esta porta há tanto tempo,', .3), ('e você aprendeu a passar por cima.', 0)],
            'sab9': [('Tem livro que lê a gente por dentro.', .45), ('Não feche os olhos.', 0)],
            'par9': [('Você leu o fim, e mesmo assim voltou.', .45), ('Isso é coragem.', 0)],
            'sab10': [('O último degrau não pede força.', .45), ('Pede que você saiba quem é.', 0)],
            'par10': [('Tantas vezes eu pedi que você se ajoelhasse.', .55), ('Hoje, quem se ajoelha sou eu.', 0)],
            'falta1': [('Ainda não.', 0)],
            'falta2': [('Ainda não.', .4), ('Continue a provação.', 0)],
            'falta3': [('Ainda não.', .4), ('O Ciclo cobra tudo.', 0)],
        }},
    # o Ferreiro Doran (31/12, o Rone: "coloca voz no ferreiro"): homem forte, quente e direto. Cumprimento, Herança e Ascensão são o texto que já estava nas janelas;
    # as do refino são curtas, criadas para o jogo
    'doran': {
        'voz': {'pm_alex': 1}, 'ritmo': 1.06, 'fita': .80, 'treme': 0, 'rouco': .15, 'sopro': .03,
        'falas': {
            'oi1': [('O fogo desta forja nunca apagou, nem no dia do Cisma.', 0)],
            'oi2': [('Trago o aço de volta à vida.', 0)],
            'certo1': [('Esse aço ficou bom.', 0)],
            'certo2': [('Mais uma de volta à vida.', 0)],
            'certo3': [('Boa peça.', .35), ('Cuide bem dela.', 0)],
            'falhou1': [('Não foi desta vez.', .35), ('O fogo continua aceso.', 0)],
            'falhou2': [('O aço é teimoso.', .35), ('Eu sou mais.', 0)],
            'quebrou1': [('Essa, o fogo levou.', .4), ('Eu sinto muito.', 0)],
            'heranca1': [('O golpe que você deu mil vezes não fica no aço.', .35), ('Fica na mão.', .35), ('Eu passo de uma peça para a outra.', 0)],
            'ascensao1': [('Aço bom não envelhece.', .4), ('Envelhece quem esquece dele.', 0)],
        }},
    # 31/12, segunda leva (o Rone: "Amigo já vai fazendo e colocando no ar"): quem cura, quem viaja e a cartomante. O que dizem saiu das janelas deles.
    # Uma voz serve a todas as curandeiras e aos guias (homens e mulheres separados): o jogo sobe ou desce um pouco o tom de cada pessoa (voz_npc.js, pessoa)
    'curandeira': {
        'st': 2, 'ritmo': .95,
        'falas': {
            'oi1': [('Deixe-me cuidar de você.', 0)],
            'oi2': [('Que a luz acompanhe os seus passos.', 0)],
            'curou1': [('Pronto.', .35), ('Vá com a luz.', 0)],
            'curou2': [('Já passou.', .35), ('Até logo.', 0)],
        }},
    'guia_h': {
        'voz': {'pm_alex': .7, 'im_nicola': .3}, 'ritmo': 1.02, 'fita': 1.02, 'treme': 0, 'rouco': .05, 'sopro': .03,
        'falas': {'oi1': [('Para onde vamos?', 0)], 'oi2': [('Levo você a qualquer cidade que já visitou.', 0)], 'novo1': [('Agora você já sabe o caminho.', .3), ('Pode voltar quando quiser.', 0)], 'vai1': [('Faça boa viagem.', 0)]}},
    'guia_m': {
        'voz': {'pf_dora': .7, 'af_sky': .3}, 'ritmo': 1.0, 'fita': 1.03, 'treme': 0, 'rouco': 0, 'sopro': .04,
        'falas': {'oi1': [('Para onde vamos?', 0)], 'oi2': [('Levo você a qualquer cidade que já visitou.', 0)], 'novo1': [('Agora você já sabe o caminho.', .3), ('Pode voltar quando quiser.', 0)], 'vai1': [('Faça boa viagem.', 0)]}},
    'zaira': {
        'voz': {'pf_dora': .75, 'af_nicole': .25}, 'ritmo': .92, 'fita': .88, 'treme': .006, 'rouco': .05, 'sopro': .12,
        'falas': {
            'oi1': [('Toda carta tem um pedaço de alma.', 0)],
            'oi2': [('Carta que não serve, eu quebro', .1), ('e devolvo os fragmentos.', 0)],
            'mesa1': [('Duas almas no mesmo papel brigam.', .4), ('Se eu acertar a dobra, elas dançam.', 0)],
            'fusao1': [('Viu?', .35), ('Elas dançam.', 0)],
        }},
    # 31/12, terceira leva (o Rone: "Pode colocar as vozes de todos que acha"): cidades, missões, masmorras, casa e Capítulos. Cada linha: mistura de vozes, ritmo, fita, treme, rouco, sopro
    # e as falas ("|" = respiro de .35 s). O que dizem é o texto das janelas deles; as frases sem janela (mercadores e o obrigado de quem dá missão) são curtas, criadas para o jogo, não estão no livro.
    # Os Capítulos (aster, velha, biblio, semrosto, liora) só falam frases do livro II. Os Amigos do Reino ficaram de fora: são gente de verdade.
    **{k: {'voz': v, 'ritmo': r, 'fita': f, 'treme': t, 'rouco': ro, 'sopro': so, 'falas': {n: [(q.strip(), .35 if i < fr.count('|') else 0) for i, q in enumerate(fr.split('|'))] for n, fr in fs.items()}} for k, (v, r, f, t, ro, so, fs) in {
        'morvan2': ({'pm_santa': .6, 'am_onyx': .4}, .90, .93, .011, .13, .07, dict(oi1='Aquela é a Torre do Cisma. | São noventa andares tomados pela Essência.', oi2='Você chegou longe.')),
        'odete': ({'pf_dora': .6, 'bf_emma': .4}, .95, .95, .008, 0, .04, dict(oi1='A Essência está vazando pelas rachaduras do Reino, e as criaturas ficaram agitadas.', oi2='Cada cidade precisa de ajuda. | Fale com os moradores.', grato1='Muito bem. | Solmira agradece.')),
        'tobias': ({'pm_alex': .6, 'am_michael': .4}, 1.05, .97, 0, .04, .02, dict(oi1='Os Campos Dourados começam aqui, a leste.', oi2='Cuidado com os Ecos Famintos! | Eles atacam quem chega perto.', grato1='Bom trabalho. | A estrada ficou mais segura.')),
        'zahra': ({'pf_dora': .6, 'bf_isabella': .4}, .90, .84, .014, .06, .08, dict(oi1='Nas ruínas daqui vaga a Sentinela sem Rosto. | Uma armadura vazia.', oi2='Sombras andam pelas dunas, de noite e de dia.', grato1='As dunas estão mais calmas. | Eu agradeço.')),
        'arlen': ({'pm_santa': .45, 'am_eric': .55}, .92, .97, .008, .04, .10, dict(oi1='Ninguém vem para cá. | Todo mundo foge.', oi2='Valdora caiu. | As muralhas estão no chão, e as torres queimam.', grato1='Você foi até lá, e voltou. | Obrigado.')),
        'lira': ({'pf_dora': .5, 'jf_alpha': .25, 'af_nicole': .25}, .92, 1.12, 0, 0, .14, dict(oi1='As árvores contam tudo. | Algumas coisas continuam falando depois de morrer.', oi2='Essa pergunta é engraçada, vindo de você.', grato1='As árvores já me contaram o que você fez.')),
        'maren': ({'pf_dora': .7, 'af_kore': .3}, .90, .80, .004, .12, .10, dict(oi1='Não responda às vozes. | O vale se alimenta de lembranças.', oi2='Ao norte fica a Ponte dos Mortos. | Quem atravessa não volta.', grato1='Hoje os mortos descansam melhor. | Obrigada.')),
        'ilene': ({'pf_dora': .55, 'if_sara': .45}, .92, .97, .004, 0, .10, dict(oi1='Você também caiu da ponte?', oi2='Onde não houver ponte, confie nos seus pés.', grato1='Você voltou. | Aqui embaixo, isso vale muito.')),
        'ondina': ({'pf_dora': .5, 'ff_siwis': .5}, .86, .95, 0, 0, .08, dict(oi1='Devagar. | Aqui, cada poça de luz guarda a lembrança de alguém.', oi2='Nas minhas estantes estão as lembranças que eu consegui salvar.', grato1='O rio agradece. | E o rio não esquece.')),
        'bento': ({'pm_santa': .5, 'im_nicola': .5}, 1.08, 1.04, 0, 0, .02, dict(oi1='Poções fresquinhas! | É só escolher.', oi2='Gosma de larva faz o melhor sabão da região.')),
        'farid': ({'pm_alex': .5, 'hm_omega': .5}, 1.0, .96, 0, .05, .03, dict(oi1='Cristais opacos valem ouro aqui no oásis.', oi2='Escolha com calma. | A areia não tem pressa.')),
        'dravo': ({'pm_santa': .5, 'am_onyx': .5}, .97, .85, 0, .10, .04, dict(oi1='Pago muito bem por uma Essência Negra.', oi2='Pode olhar. | Só não demore.')),
        'iara': ({'pf_dora': .6, 'af_jessica': .4}, 1.05, 1.0, 0, .03, .03, dict(oi1='Fibra de raiz negra vira a corda mais forte que existe.', oi2='Leve as poções. | A estrada até Valdora está tomada.')),
        'corvo': ({'pm_alex': .5, 'am_echo': .5}, .95, .90, 0, .08, .18, dict(oi1='Eu vendo. | Você não pergunta.', oi2='Raiz-osso vale ouro em Kharum. | Ninguém pergunta de onde vem.')),
        'osvaldo': ({'pm_santa': .7, 'bm_george': .3}, .95, .98, .008, .06, .05, dict(oi1='Eu compro de tudo. | Menos lembranças.', oi2='Leve poções. | Este vale não dá nada de volta.')),
        'teodoro': ({'pm_alex': .6, 'am_puck': .4}, 1.08, 1.05, 0, 0, .02, dict(oi1='Poções fresquinhas! | Segure firme, que aqui não tem chão.', oi2='O que cai daqui, eu não vou buscar.')),
        'tobias_rio': ({'pm_santa': .4, 'em_alex': .6}, 1.05, 1.07, 0, .03, .06, dict(oi1='Poções fresquinhas, e nenhuma molhou!', oi2='Está tudo seco. | Pode confiar.')),
        'bene': ({'pm_alex': .55, 'am_santa': .45}, 1.10, 1.08, 0, .15, .02, dict(oi1='Olha o peixe! | Olha a poção!', oi2='Peixe também cura. | É só comer.')),
        'dalia': ({'pf_dora': .55, 'ef_dora': .45}, 1.05, 1.02, 0, 0, .02, dict(oi1='Os canteiros e o curral são seus. | Plante, crie e venda o que quiser.', oi2='Este é o Sítio de Solmira. | Que bom ver você por aqui.')),
        'anselmo': ({'pm_alex': .5, 'am_eric': .5}, 1.12, 1.03, 0, .04, .02, dict(oi1='Quem dá mais? | Quem dá mais? | Você chegou na hora.', oi2='Quanto mais difícil de conseguir, mais a peça vale.')),
        'varek': ({'pm_santa': .5, 'bm_daniel': .5}, 1.0, .88, 0, .10, .03, dict(oi1='Quem fizer mais estrago no Coração da Fortaleza manda nela a semana inteira.', oi2='Só membros de guilda entram na Fortaleza.')),
        'brakus': ({'pm_alex': .5, 'am_fenrir': .5}, 1.02, .79, 0, .16, .02, dict(oi1='A minha arena agora fica no Limiar. | Quer ir?', oi2='Na arena, ninguém perde nada além do orgulho.')),
        'ilka': ({'pf_dora': .6, 'bf_alice': .4}, 1.0, 1.05, 0, 0, .03, dict(oi1='Debaixo de Solmira há um templo que ninguém conseguiu atravessar inteiro.', oi2='Quer ver o Templo do Eco Selado? | Eu abro a passagem.')),
        'ivanna': ({'pf_dora': .6, 'af_bella': .4}, 1.05, .92, 0, .06, .03, dict(oi1='Eu caço nestes campos desde antes do Cisma.', oi2='Mostre que aguenta o serviço.')),
        'vex': ({'pm_alex': .4, 'bm_lewis': .6}, .92, .88, 0, .03, .05, dict(oi1='A Torre não perdoa.', oi2='Quem sobe e desce noventa andares merece ser lembrado.')),
        'teodor': ({'pm_santa': .8, 'em_santa': .2}, .90, .92, .015, .08, .10, dict(oi1='Eu me perdi nesta floresta há tantos anos, que ela parou de tentar me matar.', oi2='Você ainda é interessante para a floresta.')),
        'severo': ({'pm_alex': .6, 'am_onyx': .4}, .95, .87, 0, .12, .04, dict(oi1='Faz trinta anos que eu vigio esse vale. | Ninguém atravessa.', oi2='Ninguém atravessa este vale.')),
        'oren': ({'pm_santa': .5, 'bm_fable': .5}, .86, 1.0, .012, 0, .16, dict(oi1='Eu caí da ponte há tanto tempo, que esqueci de que lado fica o céu.', oi2='Eu vejo o que ninguém vê.')),
        'brigida': ({'pf_dora': .8, 'bf_lily': .2}, .90, .89, .022, .08, .12, dict(oi1='Eu vi Valdora inteira, antes de virar cinza.', oi2='Traga o que restou de Valdora, e eu te conto como ela era.')),
        'ze': ({'pm_santa': .75, 'am_santa': .25}, .96, .96, .006, .15, .04, dict(oi1='Aqui em Cômodo, ninguém tem pressa.', oi2='Vai lá na ponta do píer, e joga a linha.')),
        'rosa': ({'pf_dora': .6, 'af_sarah': .4}, .95, .98, 0, .03, .06, dict(oi1='Esse farol nunca apagou. | Nem no dia do Cisma.', oi2='Daqui de cima, dá para ver o mar inteiro.')),
        'morbio': ({'pm_santa': .5, 'am_adam': .5}, .84, .82, .010, .13, .10, dict(oi1='Ouviu isso? | São eles.', oi2='Eu enterro quem ninguém quis enterrar.')),
        # os pregoeiros do Limiar, a casa, o castelo e quem passa
        'tacio': ({'pm_alex': .6, 'am_puck': .4}, 1.10, .97, 0, .05, .02, dict(oi1='Respeitável público! | Chegue mais, chegue mais!', oi2='Aqui não basta braço forte. | É cabeça, olho e reflexo!')),
        'belmira': ({'pf_dora': .6, 'af_alloy': .4}, 1.08, 1.0, 0, .02, .02, dict(oi1='Senhoras e senhores! | Venham ver, venham ver!', oi2='Quanto mais difícil, maior o saque!')),
        'gaspar': ({'pm_santa': .5, 'am_liam': .5}, 1.10, .91, 0, .08, .02, dict(oi1='Atenção, atenção! | O maior espetáculo do Limiar!', oi2='Aqui ninguém perde nada, além do orgulho.')),
        'bertoldo': ({'pm_alex': .6, 'am_adam': .4}, 1.05, .89, 0, .12, .03, dict(oi1='Venha, venha! | A Mina da Forja está aberta.', oi2='Lá no fundo está o Capataz da Mina.')),
        'odalia': ({'pf_dora': .6, 'af_river': .4}, .90, .90, .004, 0, .12, dict(oi1='O sétimo sino nunca parou de tocar.', oi2='Quem ouve a badalada fora do silêncio, cai.')),
        'bras': ({'pm_santa': .6, 'bm_george': .4}, .92, .86, 0, .20, .12, dict(oi1='A cidade que o Vazio queimou ainda arde.', oi2='A cinza dela gruda na pele e sufoca.')),
        'severino': ({'pm_alex': .5, 'bm_george': .5}, .95, .90, 0, .04, .05, dict(oi1='No fundo da última fenda está o trono vazio.', oi2='O que restou do Rei ainda governa ali.')),
        'ilda': ({'pf_dora': .65, 'bf_emma': .35}, .92, 1.01, .003, 0, .05, dict(oi1='Eu guardo os capítulos do segundo livro.', oi2='Quem rasga uma página fica devendo a história.')),
        'fifi': ({'pf_dora': .55, 'af_nova': .45}, 1.12, 1.07, 0, 0, .02, dict(oi1='Ficha na mão! | Isto aqui é só uma brincadeira.', oi2='O prêmio é se gabar do recorde!')),
        'guarda': ({'pm_alex': .5, 'am_onyx': .5}, 1.0, .81, 0, .08, .03, dict(oi1='Pode olhar. | Passar, não.', oi2='Já vieram muitos. | Ninguém chegou nem no portão.')),
        'orlo': ({'pm_santa': .5, 'hm_psi': .5}, 1.0, 1.0, 0, .04, .05, dict(oi1='Eu só passo por aqui de vez em quando. | E não fico muito.', oi2='Tenho coisas que não se acham por aí.')),
        'clara': ({'pf_dora': .6, 'af_aoede': .4}, 1.02, 1.0, 0, 0, .03, dict(oi1='Que bom ter você em casa. | Eu cuido de tudo por aqui.', oi2='Mais móveis, mais conforto.')),
        'tiberio': ({'pm_santa': .5, 'em_alex': .5}, 1.05, .90, 0, .10, .02, dict(oi1='Quer uma casa maior? | Eu construo, cômodo por cômodo.', oi2='Quem sai de uma casa confortável caça melhor.')),
        'pipo': ({'pm_alex': .6, 'am_puck': .4}, 1.15, 1.18, 0, 0, .02, dict(oi1='Pedra, papel ou tesoura?', oi2='Quem ganha, leva coroas!', fim1='Chega por hoje! | Volte amanhã.')),
        # quem anda pelo Castelo da guilda
        'ronda': ({'pm_alex': .5, 'am_liam': .5}, 1.02, .93, 0, .06, .03, dict(oi1='Ronda no saguão, como sempre. | Ninguém entra sem ser da guilda!')),
        'capitao': ({'pm_santa': .6, 'am_michael': .4}, .95, .87, 0, .10, .05, dict(oi1='Servi na guarda de Auren no dia em que o céu rachou.')),
        'matilde': ({'pf_dora': .6, 'af_jessica': .4}, 1.08, 1.06, 0, 0, .04, dict(oi1='Ai, essa poeira não acaba!')),
        'godofredo': ({'pm_santa': .6, 'am_puck': .4}, 1.08, .92, 0, .10, .03, dict(oi1='Hoje tem javali assado!')),
        'biblio_castelo': ({'pm_santa': .6, 'bm_lewis': .4}, .92, 1.04, .006, 0, .16, dict(oi1='Silêncio, por favor.')),
        'viajante': ({'pm_alex': .55, 'am_echo': .45}, .98, 1.0, .004, 0, .10, dict(oi1='Uma raiz engoliu o anel da minha mãe. | Por favor.')),
        'eco': ({'pf_dora': .5, 'af_nicole': .5}, .86, 1.08, .004, 0, .32, dict(oi1='Traga o pó dos meus irmãos, e eu te conto um segredo.')),
        # os Capítulos: frases do livro II, como estão em vozes.js
        'aster': ({'pm_alex': .5, 'am_liam': .5}, .92, .98, 0, 0, .08, dict(oi1='O lugar onde sua mãe está é chamado de Entre.', oi2='Depois que você tocou nos Devoradores, todos os mundos perceberam sua presença.')),
        'velha': ({'pf_dora': .7, 'bf_lily': .3}, .88, .82, .018, .06, .15, dict(oi1='Finalmente. | Você voltou.', oi2='Demorou mais do que esperávamos.')),
        'biblio': ({'pm_santa': .5, 'bm_daniel': .5}, .90, .97, 0, 0, .05, dict(oi1='Eu já tive muitos.', oi2='Toda história precisa de alguém que a escreva.')),
        'semrosto': ({'pf_dora': 1}, .84, .90, 0, 0, .18, dict(oi1='Visitantes.', oi2='Aqui vocês descobrem quem podem ser.')),
        'liora': ({'pf_dora': .5, 'jf_nezumi': .25, 'af_sky': .25}, .98, 1.16, 0, 0, .04, dict(oi1='Eu precisava encontrar vocês.', oi2='Alguém precisava lembrar.')),
    }.items()},
}


SOA = {'Visitantes.': 'Visitantes!'}   # o que o programa lê errado: a legenda fica com o texto certo e ele recebe este
ST = os.environ.get('SUPERTONIC', '/tmp/voz/novas/sherpa-onnx-supertonic-3-tts-int8-2026-05-11') + '/'
def motor_st():
    import sherpa_onnx as s
    return s.OfflineTts(s.OfflineTtsConfig(model=s.OfflineTtsModelConfig(num_threads=4, supertonic=s.OfflineTtsSupertonicModelConfig(duration_predictor=ST + 'duration_predictor.int8.onnx', text_encoder=ST + 'text_encoder.int8.onnx',
        vector_estimator=ST + 'vector_estimator.int8.onnx', vocoder=ST + 'vocoder.int8.onnx', tts_json=ST + 'tts.json', unicode_indexer=ST + 'unicode_indexer.bin', voice_style=ST + 'voice.bin'))))


def nota(x, sr):
    """quanto a tomada é fala boa: voz limpa (sem ranger) nas vogais, a última vogal com força e a melodia que sobe e desce. Serve para escolher entre tomadas, não para aprovar"""
    x = signal.resample_poly(x, 16000, sr); o, e, c = [], [], []
    for i in range(0, len(x) - 640, 160):
        q = x[i:i + 640] * np.hanning(640); a = np.fft.irfft(np.abs(np.fft.rfft(q, 4096)) ** 2); j = 40 + np.argmax(a[40:246]); e.append(np.sqrt((q * q).mean())); c.append(a[j] / (a[0] + 1e-12)); o.append(16000 / j)
    o, e, c = map(np.array, (o, e, c)); ok = e > e.max() * .1; v = ok & (c > .45); g = [k for k in np.split(np.arange(len(e)), np.nonzero(np.diff(ok.astype(int)))[0] + 1) if ok[k[0]] and (c[k] > .45).sum() >= 6]
    if not g: return -9
    st = 12 * np.log2(o[v] / np.median(o[v])); vai = np.percentile(st, 92) - np.percentile(st, 8); u = g[-1]; return round(float((c[ok] > .6).mean() * 4 + (c[u] > .6).mean() * 3 + min(0, 12 + 20 * np.log10(e[u].max() / e.max())) * .3 - abs(vai - 9) * .2), 2)


def fala_st(quem, tomadas=4):
    import soundfile as sf, sherpa_onnx
    m = motor_st()
    for npc in quem:
        n = NPCS[npc]
        for f, partes in n['falas'].items():
            g = sherpa_onnx.GenerationConfig(); g.sid = n['st']; g.speed = n['ritmo']; g.num_steps = 16; g.extra = {'lang': 'pt'}   # a fala inteira de uma vez: a pausa e a melodia entre as frases são dele
            L = [(nota(x, a.sample_rate), x, a.sample_rate) for a in (m.generate(' '.join(q[0] for q in partes), g) for _ in range(tomadas)) for x in [np.array(a.samples, np.float32)]]; b = max(L, key=lambda q: q[0]); print(npc, f, [q[0] for q in L], flush=True)
            sf.write(f'{CRU}/{npc}_{f}_st.wav', b[1], b[2], subtype='PCM_16')


def fala(*quem):
    if [q for q in quem if 'st' in NPCS[q]]: fala_st([q for q in quem if 'st' in NPCS[q]])
    quem = [q for q in quem if 'st' not in NPCS[q]]
    if not quem: return
    import soundfile as sf
    from kokoro_onnx import Kokoro
    k = Kokoro(MOD + '/kokoro-v1.0.onnx', MOD + '/voices-v1.0.bin')
    for npc in quem:
        n = NPCS[npc]; v = sum(p * k.get_voice_style(q) for q, p in n['voz'].items()).astype(np.float32)
        for f, partes in n['falas'].items():
            for i, (t, _, *r) in enumerate(partes): x, sr = k.create(SOA.get(t, t), voice=v, speed=r[0] if r else n['ritmo'], lang='pt-br'); sf.write(f'{CRU}/{npc}_{f}_{i + 1}.wav', x, sr, subtype='PCM_16')


def fil(x, t, f, o=2): return signal.sosfilt(signal.butter(o, f, t, fs=SR, output='sos'), x)
def p(x): return x / (np.max(np.abs(x)) + 1e-9)
def le(n):
    import soundfile as sf
    x, sr = sf.read(f'{CRU}/{n}.wav'); e = np.convolve(np.abs(x), np.ones(400) / 400, 'same'); k = np.nonzero(e > .006)[0]; x = x[max(0, k[0] - 700):k[-1] + 2200]; m = min(240, len(x) // 4); x[:m] *= np.linspace(0, 1, m); x[-m * 4:] *= np.linspace(1, 0, m * 4); return signal.resample_poly(x, SR, sr)
def sussurro(x, R, N=1024):
    f, t, Z = signal.stft(x, SR, nperseg=N, noverlap=N - N // 4); m = signal.fftconvolve(np.abs(Z), np.ones((11, 1)) / 11, 'same'); y = signal.istft(m * np.exp(2j * np.pi * R.random(Z.shape)), SR, nperseg=N, noverlap=N - N // 4)[1][:len(x)]; return np.pad(y, (0, len(x) - len(y)))


def humano(x, n, R):
    """a idade: fita um pouco mais lenta, o tom que treme de leve e sem regra, um fio de rouquidão e de ar. Nada de oitava, eco nem gigante"""
    N = int(len(x) / n['fita']); t = np.arange(N) / SR; q = np.arange(0, t[-1] + .2, .05); anda = np.interp(t, q, np.convolve(R.normal(0, 1, len(q)), [.25, .5, .25], 'same')); fase = 2 * np.pi * np.cumsum(5.2 + .7 * anda) / SR
    vel = n['fita'] * (1 + n['treme'] * np.sin(fase) + .5 * n['treme'] * anda); pos = np.cumsum(vel); pos *= (len(x) - 1) / pos[-1]; m = p(np.interp(pos, np.arange(len(x)), x)) * (1 + .05 * np.sin(fase + .8))
    j = np.interp(t, q, np.cumsum(R.normal(0, .5, len(q)))); y = m * (1 + n['rouco'] * np.sin(2 * np.pi * 31 * t + j)) + n['sopro'] * fil(p(sussurro(m, R)), 'high', 1200)
    """o alto-falante do celular quase não toca abaixo de 250 Hz: a fala se entende pelos médios"""
    y = p(y); y = y + .45 * fil(fil(y, 'high', 350), 'low', 1000) + 2.5 * fil(fil(y, 'high', 1300), 'low', 4600) - .25 * fil(fil(y, 'high', 100), 'low', 220); return fil(p(np.tanh(1.35 * p(y))), 'high', 85)


def grava(npc, f, y, sai, kb='64k'): subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 's16le', '-ar', str(SR), '-ac', '1', '-i', '-', '-b:a', kb, f'{sai}/{npc}_{f}.mp3'], input=(np.clip(y, -1, 1) * 32000).astype('<i2').tobytes(), check=True)


def limpo(n):
    """acabamento leve: tira o grave que o celular não toca, um pouco de presença nos médios, nivela devagar e um fio de sala"""
    import soundfile as sf
    x, sr = sf.read(n); x = signal.resample_poly(x, SR, sr) if sr != SR else x; e = np.convolve(np.abs(x), np.ones(900) / 900, 'same'); k = np.nonzero(e > .004)[0]; x = x[max(0, k[0] - 1500):k[-1] + 4500]; x[:300] *= np.linspace(0, 1, 300); x[-2500:] *= np.linspace(1, 0, 2500)
    y = fil(x, 'high', 90); y = y + .55 * fil(fil(y, 'high', 1800), 'low', 5200); w = np.sqrt(np.convolve(y * y, np.hanning(6600) / np.hanning(6600).sum(), 'same')); alvo = np.percentile(w, 90); y = y * (np.maximum(w, alvo * .12) / alvo) ** -.28
    y = np.concatenate([np.zeros(int(.03 * SR)), y, np.zeros(int(.25 * SR))]); R = np.random.default_rng(5); k = int(.22 * SR); ir = R.standard_normal(k) * np.exp(-np.arange(k) / SR * 6.9 / .22); ir[:int(.012 * SR)] = 0; s = fil(signal.fftconvolve(y, ir)[:len(y)], 'low', 3000); y = y + .035 * s / np.abs(s).max() * np.abs(y).max()
    at = np.abs(y) > .1 * np.abs(y).max(); y = y / np.sqrt((y[at] ** 2).mean()) * .26; a = np.abs(y); return np.where(a > .7, np.sign(y) * (.7 + .25 * np.tanh((a - .7) / .25)), y)   # só o pico passa pelo limitador


def pronta(npc, sai):
    os.makedirs(sai, exist_ok=True); n = NPCS[npc]; R = np.random.default_rng(11); curva = {}
    for f, partes in n['falas'].items():
        if 'st' in n: y = limpo(f'{CRU}/{npc}_{f}_st.wav'); grava(npc, f, y, sai, '96k'); curva[f] = [round(len(y) / SR, 2), ' '.join(q[0] for q in partes), []]; continue
        y = np.zeros(int(.03 * SR)); ini = []
        for i, (t, pausa, *_) in enumerate(partes): ini.append(round(len(y) / SR, 2)); y = np.concatenate([y, humano(le(f'{npc}_{f}_{i + 1}'), n, R), np.zeros(int(SR * pausa))])
        seca = y.copy(); y = np.concatenate([y, np.zeros(int(.35 * SR))]); k = int(.32 * SR); ir = R.standard_normal(k) * np.exp(-np.arange(k) / SR * 6.9 / .30); ir[:int(.011 * SR)] = 0; w = fil(fil(signal.fftconvolve(y, ir)[:len(y)], 'low', 2600), 'high', 220)
        y = y + .10 * w / np.max(np.abs(w)) * np.max(np.abs(y)); at = np.abs(seca) > .02; r = np.sqrt((seca[at] ** 2).mean()); y = np.tanh(y / r * .29); y[-2000:] *= np.linspace(1, 0, 2000); grava(npc, f, y, sai)
        curva[f] = [round(len(y) / SR, 2), ' '.join(q[0] for q in partes), ini]
        X = np.abs(np.fft.rfft(y)) ** 2; h = np.fft.rfftfreq(len(y), 1 / SR); T = X.sum(); fx = lambda a, b: round(100 * X[(h >= a) & (h < b)].sum() / T); print(f'{f:9s} {len(y) / SR:5.2f} s {os.path.getsize(f"{sai}/{npc}_{f}.mp3") // 1024:3d} KB | <250 {fx(0, 250)}% 250-1k {fx(250, 1000)}% 1-4k {fx(1000, 4000)}% | pico {np.abs(y).max():.2f}')
    L = A + '/../../3d/som/npcs.js'; tudo = json.loads(open(L, encoding='utf8').read().split('VOZES_NPC = ')[1].rstrip().rstrip(';')) if os.path.exists(L) else {}; tudo[npc] = {f: c[:2] for f, c in curva.items()}
    open(L, 'w', encoding='utf8').write('// Gerado por scripts/som/voz_npc.py: não editar. NPC: { fala: [segundos, o que ele diz] }\nconst VOZES_NPC = ' + json.dumps(tudo, ensure_ascii=False, separators=(',', ':')) + ';\n')


if __name__ == '__main__':
    if sys.argv[1] == 'fala': fala(*sys.argv[2:])   # os dois aceitam vários NPCs de uma vez
    else: [pronta(q, A + '/../../3d/som/npc') for q in sys.argv[2:]]
