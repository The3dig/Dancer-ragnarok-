# Pedido de arte do MMO: equipamentos, relíquias e materiais

Pedido do Rone em 25/12/2026, dividido entre as duas conversas: **esta parte é da conversa do jogo casual** (quem esculpe). O MMO cuida do código e dos ícones das habilidades.

## O que o Rone quer
- O nível das evoluções do Kravenox e das criaturas do kit (Primeiro Irmão, Rei do Vazio, Devorador). Escuro, material de verdade, detalhe fino, luz de cinema.
- Ele **reprovou** a primeira leva do MMO: "olha como estão infantil as coisas". Eram formas lisas e gordinhas, cor chapada e viva, brilho demais, contorno grosso.
- Sem Gemini e sem Canva: só o nosso estúdio.

## Como entregar
- `kit-kravenox/mmo-itens/<id>.png`, 512×512, fundo transparente, a peça ocupando uns 88% do quadro, vista de 3/4, luz principal de cima à esquerda e um contorno de luz atrás na cor do conjunto.
- Precisa ser reconhecida pequena (44 px na tela do celular): silhueta forte e diferente das outras.
- Se sair fácil, o modelo `.glb` leve (até 3 mil triângulos) na mesma pasta: serve para mostrar o item caindo no chão.
- Começar por uma amostra (o conjunto das Correntes inteiro e 5 relíquias) para o Rone aprovar antes do resto. Depois, em lotes.

## Conjuntos de equipamento

### Conjunto das Correntes do Entre (nível 200)
Livro II, cap. 11, a Prisão entre Mundos: "não havia chão nem céu, apenas milhares de correntes". Aço azulado, frio e gasto, elos quebrados presos na peça, luz azul só nas frestas.

| id | nome | peça |
|---|---|---|
| `lamina_elo` | Lâmina do Elo Partido | arma |
| `elmo_entre` | Elmo do Prisioneiro | elmo |
| `couraca_elos` | Couraça dos Mil Elos | peitoral ou manto |
| `grilhoes_entre` | Grilhões Quebrados | luvas (par) |
| `passos_nada` | Passos sobre o Nada | botas (par) |
| `anel_elo` | Anel do Último Elo | anel |
| `chave_entre` | Chave que Não Abre | colar |

### Conjunto dos Espinhos Antigos (nível 220)
Cap. 16, a Cidade dos Espinhos e o templo antigo. Ferro escuro avermelhado e bronze velho, espinhos crescendo de dentro do metal, símbolo dos Espinhos gravado.

| id | nome | peça |
|---|---|---|
| `lamina_montanha` | Espinho da Montanha | arma |
| `coroa_templo` | Coroa do Templo Antigo | elmo |
| `couraca_estatua` | Couraça da Estátua que Pisca | peitoral ou manto |
| `garras_devoto` | Garras do Devoto | luvas (par) |
| `grevas_escadaria` | Grevas da Escadaria | botas (par) |
| `anel_simbolo` | Anel do Símbolo | anel |
| `colar_livro_vazio` | Colar do Livro Vazio | colar |

### Conjunto da Biblioteca do Fim (nível 240)
Cap. 21, a Biblioteca do Fim. Couro de encadernação antigo, cantoneira de latão, folhas de livro de verdade (amassadas, escritas à mão), tinta preta escorrendo.

| id | nome | peça |
|---|---|---|
| `pena_fim` | Pena que Escreve o Fim | arma |
| `capuz_leitor` | Capuz do Leitor | elmo |
| `manto_paginas` | Manto das Páginas Soltas | peitoral ou manto |
| `luvas_tinta` | Luvas Manchadas de Tinta | luvas (par) |
| `botas_corredor` | Botas do Corredor sem Fim | botas (par) |
| `anel_marcador` | Anel do Marcador | anel |
| `relogio_estante` | Relógio da Última Estante | colar |

### Conjunto do Último Mundo (nível 260)
Cap. 27, a Estrada entre as Estrelas e o Rei do Último Mundo. Prata antiga e tecido de céu noturno, órbitas finas, rosto sempre vazio ou espelhado.

| id | nome | peça |
|---|---|---|
| `cetro_ultimo` | Cetro do Último Mundo | arma |
| `elmo_semrosto` | Elmo dos Sem-Rosto | elmo |
| `manto_ceu` | Manto do Céu Noturno | peitoral ou manto |
| `maos_estrela` | Mãos de Estrela Caída | luvas (par) |
| `passos_estrada` | Passos da Estrada Alta | botas (par) |
| `anel_orbita` | Anel da Órbita | anel |
| `espelho_portador` | Espelho do Portador | colar |

### Conjunto Não Escrito (nível 280)
Cap. 32, um mundo sem nome. Pedra branca e porcelana trincada, com fios de ouro nas trincas; peças que parecem ainda não terminadas.

| id | nome | peça |
|---|---|---|
| `lamina_sem_historia` | Lâmina sem História | arma |
| `elmo_escolha` | Elmo da Primeira Escolha | elmo |
| `couraca_branco` | Couraça em Branco | peitoral ou manto |
| `maos_escolhem` | Mãos que Escolhem | luvas (par) |
| `botas_primeiro_passo` | Botas do Primeiro Passo | botas (par) |
| `anel_sem_nome` | Anel sem Nome | anel |
| `pingente_porta` | Pingente da Porta Errante | colar |

### Conjunto do Primeiro Silêncio (nível 160)
O Primeiro Silêncio (chefe de sábado). Ferro cinza fosco, faixas pretas de pano, boca costurada ou ausente, nenhuma luz forte: só um branco frio.

| id | nome | peça |
|---|---|---|
| `lamina_muda` | Lâmina Muda | arma |
| `elmo_sem_boca` | Elmo sem Boca | elmo |
| `couraca_primeira_noite` | Couraça da Primeira Noite | peitoral ou manto |
| `maos_calam` | Mãos que Calam | luvas (par) |
| `passos_sem_eco` | Passos sem Eco | botas (par) |
| `anel_intervalo` | Anel do Intervalo | anel |
| `sino_sem_badalo` | Sino sem Badalo | colar |

### Conjunto da Noite Vermelha (nível cresce com o jogador)
O Primeiro Devorador (Noite Vermelha). Carapaça preta de bicho, dentes, brasa vermelha por dentro, a lua rubra.

| id | nome | peça |
|---|---|---|
| `presa_noite` | Presa da Noite Vermelha | arma |
| `elmo_eclipse` | Elmo do Céu Rubro | elmo |
| `carapaca_devorada` | Carapaça Devorada | peitoral ou manto |
| `garras_fome` | Garras da Fome | luvas (par) |
| `grevas_ceu_partido` | Grevas do Céu Partido | botas (par) |
| `anel_lua_rubra` | Anel da Lua Rubra | anel |
| `memoria_engolida` | Memória Engolida | colar |

### Dois anéis da Arena das Facções
| id | nome |
|---|---|
| `anel_meiodia` | Anel do Meio-Dia (o sol, lado da Luz) |
| `anel_meianoite` | Anel da Meia-Noite (a lua, lado da Escuridão) |

### Conjuntos que já existem e nunca tiveram desenho
**Sepulcral do Rei** (Rei das Catacumbas): osso velho, ouro gasto, verde da lanterna do coveiro. **Vazio** (Fendas): aço preto, brasa por dentro, roxo.

| id | nome |
|---|---|
| `foice_sepulcral` | Foice Sepulcral do Rei |
| `coroa_sepulcral` | Coroa Sepulcral do Rei |
| `couraca_sepulcral` | Couraça Sepulcral do Trono |
| `manoplas_sepulcrais` | Manoplas Sepulcrais do Carrasco |
| `grevas_sepulcrais` | Grevas Sepulcrais |
| `anel_sepulcral` | Anel Sepulcral do Rei sem Nome |
| `relicario_sepulcral` | Relicário Sepulcral (colar) |
| `lamina_rei_vazio` | Lâmina do Rei do Vazio |
| `elmo_gigante_cinzas` | Elmo do Gigante das Cinzas |
| `couraca_brasas` | Couraça das Brasas Eternas |
| `manoplas_cinzas_vivas` | Manoplas das Cinzas Vivas |
| `grevas_sentinela_vazio` | Grevas da Sentinela do Vazio |
| `anel_setimo_sino` | Anel do Sétimo Sino |
| `badalo_silencio` | Badalo do Silêncio (colar) |
| `elmo_guardiao` | Elmo do Guardião Eterno (cavaleiro, aço e ouro) |

### Materiais
| id | nome |
|---|---|
| `brasa_ancestral` | Brasa Ancestral (carvão antigo ainda aceso) |
| `pagina_livro` | Página Arrancada (folha rasgada do livro) |
| `frag_fenda` | Fragmento do Vazio (cristal escuro) |

## Relíquias: uma de cada chefe, 68 no total
São objetos que o chefe guardava. A frase é a lenda de cada uma e ajuda no desenho. (Nomes criados para o jogo, não estão no livro.)

### Chefes de campo
| id | nome | de quem | lenda |
|---|---|---|---|
| `casulo_larvamae` | Casulo da Larva-Mãe | Larva-Mãe | Ainda está morno. O que dorme lá dentro sonha com a mãe. |
| `no_petrificado` | Nó de Raiz Petrificada | Raiz Petrificada | A raiz apertou tanto que virou pedra, e nem assim soltou. |
| `coracao_cristalizado` | Coração Cristalizado | Guerreiro Cristalizado | O guerreiro parou no meio do golpe. O coração, não. |
| `glandula_brasa` | Glândula Incendiária | Larva Incendiária | Guarde longe de papel, de palha e de gente distraída. |

### Mini-chefes do Reino
| id | nome | de quem | lenda |
|---|---|---|---|
| `mascara_sentinela` | Máscara da Sentinela | Sentinela sem Rosto | Por dentro não há marca de rosto nenhum. |
| `pinca_rei` | Pinça do Rei Caranguejo | Rei Caranguejo | Mesmo arrancada, ela ainda fecha quando sente perigo. |
| `fio_carrasco` | Fio do Carrasco | Carrasco de Valdora | O que sobrou da lâmina que Valdora aprendeu a não olhar. |
| `selo_branco` | Selo do Templo Branco | Guardião Branco | Quem o carrega lembra aos grandes que eles também caem. |
| `lanterna_guardiao` | Lanterna do Primeiro Guardião | O Primeiro Guardião | A chama não esquenta. Ela só se recusa a apagar. |
| `gota_fonte` | Gota da Fonte | A Sombra da Fonte | Uma gota que nunca seca e nunca cai. |
| `espelho_rio` | Espelho do Rio | O Guardião Branco do Rio | Mostra a água, não quem olha. |
| `presa_alfa` | Presa do Alfa | Qualquer monstro Alfa | O bando reconhece quem anda com ela. |

### Torre do Cisma
| id | nome | de quem | lenda |
|---|---|---|---|
| `chave_portao` | Chave do Portão | Guardião do Portão, andar 5 | Não abre mais nada. Mas o caminho parece mais curto com ela. |
| `cadeado_carcereiro` | Cadeado do Carcereiro | Carcereiro do Cisma, andar 10 | Fechado por dentro. |
| `brasa_guardada` | Brasa Guardada | Guardião das Brasas, andar 15 | Alguém a soprou durante anos para que não morresse sozinha. |
| `trombeta_arauto` | Trombeta do Arauto | Arauto do Soberano, andar 20 | O último som que ela fez foi uma despedida. |
| `lasca_gelo_vazio` | Lasca do Gelo Vazio | Guardião do Gelo Vazio, andar 25 | Fria do jeito que só o nada consegue ser. |
| `capuz_carrasco` | Capuz do Carrasco do Cisma | Carrasco do Cisma, andar 30 | Os furos dos olhos foram costurados. Ele preferia assim. |
| `garganta_vigia` | Garganta do Vigia | Vigia Sem Voz, andar 35 | Tudo o que ele nunca disse ainda cabe aqui. |
| `eco_partido` | Eco Partido | Senhor dos Ecos Partidos, andar 40 | Repete o que ouve, sempre um pouco mais baixo. |
| `urna_cinza_fria` | Urna da Cinza Fria | Guardião da Cinza Fria, andar 45 | Quem já virou cinza uma vez não tem pressa de virar de novo. |
| `coracao_sentinela` | Coração de Sentinela | Coração de Sentinela, andar 50 | Engrenagens que bateram só para saber como era. |
| `fuso_tecela` | Fuso da Tecelã | Tecelã de Sombras, andar 55 | O fio é feito da sombra de quem passou por ela. |
| `coroa_ossos_calados` | Coroa dos Ossos Calados | Rei dos Ossos Calados, andar 60 | Reinou sobre quem não podia discordar. |
| `olho_nao_pisca` | Olho que Não Pisca | Olho que Não Pisca, andar 65 | Ele viu tudo e não contou para ninguém. |
| `sino_silencio` | Sino do Arauto do Silêncio | Arauto do Silêncio, andar 70 | Quando toca, todo o resto para. |
| `diapasao_som` | Diapasão do Último Som | Guardião do Último Som, andar 75 | A nota que ele guarda quebra vidro, osso e promessa. |
| `linha_boca` | Linha da Boca Costurada | Boca Costurada, andar 80 | Três pontos. O quarto ela arrancou para gritar. |
| `vela_sombra` | Vela da Sombra Antes da Luz | Sombra Antes da Luz, andar 85 | Acesa, ela escurece o quarto. |
| `dedo_silencio` | Dedo do Primeiro Silêncio | Mão do Primeiro Silêncio, andar 90 | Sempre apontado para cima, pedindo que ninguém fale. |

### Abismo do Cisma
| id | nome | de quem | lenda |
|---|---|---|---|
| `broca_escavador` | Broca do Escavador | Escavador de Pedra, 5º andar | Gasta de tanto procurar a saída para baixo. |
| `ovo_rubro` | Ovo Rubro | Mãe das Larvas Rubras, 10º andar | Alguma coisa aprende lá dentro. |
| `bolsa_acido` | Bolsa de Ácido | Devorador Ácido, 15º andar | Já comeu três frascos. Este aqui também não vai durar. |
| `presa_serpente` | Presa da Serpente Funda | Serpente das Profundezas, 20º andar | Oca por dentro. O veneno acabou, a fome não. |
| `dente_boca_vazio` | Dente da Boca do Vazio | Boca do Vazio, 25º andar | Tudo o que ela engoliu ainda está em algum lugar. |
| `sonho_coisa` | Sonho da Coisa que Dormia | A Coisa que Dormia, 30º andar | Encoste no ouvido. Dá para ouvir alguém respirando. |

### Catacumbas do Ossário
| id | nome | de quem | lenda |
|---|---|---|---|
| `osso_esquecido` | Osso do Esquecido | Guardião do Ossuário, 1º andar | Ninguém lembrou de enterrar. Alguém lembrou de guardar. |
| `lagrima_lamento` | Lágrima da Lamentação | Guardião do Ossuário, 2º andar | As paredes choram baixinho. Esta caiu na sua mão. |
| `selo_sarcofago` | Selo de Sarcófago | Guardião do Ossuário, 3º andar | O rei lá dentro mandou dizer que não quer visita. |
| `machado_cepo` | Machado do Cepo | Guardião do Ossuário, 4º andar | O cabo guarda a marca de uma mão só. |
| `frasco_alagado` | Frasco do Ossário Alagado | Guardião do Ossuário, 5º andar | Água de baixo da terra. Os mortos não se afogam nela. |
| `rosa_cristal` | Rosa de Cristal | Guardião do Ossuário, 6º andar | Cresceu entre duas costelas, procurando luz. |
| `raiz_esquecimento` | Raiz do Esquecimento | Guardião do Ossuário, 7º andar | Amarre no pulso e tente lembrar por quê. |
| `flor_gelo` | Flor de Gelo | Guardião do Ossuário, 8º andar | Desabrochou uma vez, em cima de um túmulo, e nunca mais murchou. |
| `elo_condenado` | Elo dos Condenados | Guardião do Ossuário, 9º andar | Da corrente que prende o Reino. Ainda está em brasa. |
| `coroa_sem_nome` | Coroa do Rei sem Nome | Rei das Catacumbas, 10º andar | O nome estava gravado por dentro. Ele mesmo raspou. |

### Capítulos do Livro II
| id | nome | de quem | lenda |
|---|---|---|---|
| `pena_sexta_asa` | Pena da Sexta Asa | Sombra de Seis Asas, Capítulo I | As outras cinco voltaram para a escuridão. |
| `pagina_em_branco` | Página em Branco | Guardião do Livro Vazio, Capítulo II | Espera uma história boa o bastante. |
| `tinteiro_escriba` | Tinteiro do Escriba | O Escriba de Tinta, Capítulo III | A tinta sobe sozinha pela pena quando ninguém olha. |
| `lasca_ultimo_mundo` | Lasca do Último Mundo | Estátua do Rei do Último Mundo, Capítulo IV | Um pedaço do ombro de quem carregou um mundo inteiro. |
| `ultima_linha` | A Última Linha | O Que Não Foi Escrito, Capítulo V | Dá para ler, mas cada um lê uma coisa. |
| `dado_caos` | Dado de Caos | Caos, em qualquer Capítulo | Tem seis lados, e nenhum deles é o que caiu. |

### Fendas do Vazio
| id | nome | de quem | lenda |
|---|---|---|---|
| `badalo_rachado` | Badalo Rachado | O Sétimo Sino, Fenda I | O sétimo toque ninguém ouve: sente. |
| `cinza_gigante` | Cinza do Gigante | Gigante das Cinzas, Fenda II | Um punhado basta para lembrar do incêndio inteiro. |
| `semente_trono` | Semente do Trono Vazio | Rei do Vazio, Fenda III | Plante no escuro. Não regue. Não sente. |

### Os grandes encontros
| id | nome | de quem | lenda |
|---|---|---|---|
| `fragmento_silencio` | Fragmento do Primeiro Silêncio | O Primeiro Silêncio, todo sábado | Antes da primeira palavra já existia isto. |
| `fossil_verme` | Coração Fóssil do Verme | Verme Colossal, de 15 em 15 dias | Pesa como uma montanha pequena e bate uma vez por dia. |
| `olho_noite` | Olho da Noite Vermelha | O Primeiro Devorador | "Eu não sou o Primeiro. Sou apenas o primeiro a chegar." |
| `estandarte_campeao` | Estandarte do Campeão | Campeão Sombrio, no castelo da guilda | Só pesa para quem o carrega sozinho. |
| `medalhao_meiodia` | Medalhão do Meio-Dia | Thornox, na Arena das Facções | O sol dele não desce. |
| `medalhao_meianoite` | Medalhão da Meia-Noite | Kravenox, na Arena das Facções | Quanto mais escuro, melhor ele enxerga. |
| `estilhaco_fortaleza` | Estilhaço da Fortaleza | Coração da Fortaleza, na Guerra de Guildas | A muralha caiu. Este pedaço não ficou sabendo. |

### Masmorras da semana
| id | nome | de quem | lenda |
|---|---|---|---|
| `prisma_eco` | Prisma do Eco | Guardião do Eco, Templo do Eco Selado | Uma luz entra, quatro saem, e todas dizem a mesma coisa. |
| `vela_cripta` | Vela da Cripta | Guardião das Cartas, Cripta das Cartas | As cartas viradas para baixo se viram para olhar. |
| `picareta_capataz` | Picareta do Capataz | Capataz da Mina, Mina da Forja | Ele batia o ponto com ela. Na parede e nos outros. |

### Eventos
| id | nome | de quem | lenda |
|---|---|---|---|
| `estrela_cadente` | Estrela Cadente | Estrela rara da Chuva de Estrelas | Ainda está decidindo se caiu ou se desceu. |
| `bandeira_invasor` | Bandeira do Invasor | Quem defende uma cidade na Invasão | Rasgada no portão. Eles entraram; ela, não. |
| `bussola_orlo` | Bússola do Orlo | Mercador Orlo, no Mercador Raro | Aponta sempre para o próximo negócio. |

