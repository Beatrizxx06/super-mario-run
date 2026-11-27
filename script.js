
const mario = document.querySelector('.mario');
const obstacles = document.querySelector('.obstacles');
const game = document.querySelector('.game');
const gameOver = document.querySelector('.game-over');
const scoreElement = document.querySelector('#score');

let pontos = 0;
let jogoAtivo = true;

// FÍSICA DO MARIO
let altura = 0;
let velocidadeY = 0;

let pulosDisponiveis = 2;

const forcaPulo = 720;
const gravidade = 1800;

let ultimoTempo = 0;

// TEMPORIZADORES
let contador;
let gerador;
let colisao;

// CONTROLE DE PULO DUPLO
function pular() {

    if (!jogoAtivo || pulosDisponiveis <= 0) {
        return;
    }

    velocidadeY = forcaPulo;

    pulosDisponiveis--;
}

// TECLADO
document.addEventListener('keydown', (event) => {

    if (event.code === 'Space') {

        event.preventDefault();

        if (!event.repeat) {
            pular();
        }
    }
});

// CLIQUE
game.addEventListener('click', (event) => {

    if (event.target.closest('button')) return;

    pular();
});

// FÍSICA E MOVIMENTO
function atualizarFisica(tempo) {

    if (!jogoAtivo) return;

    if (!ultimoTempo) {
        ultimoTempo = tempo;
    }

    const delta = Math.min((tempo - ultimoTempo) / 1000, 0.04);

    ultimoTempo = tempo;

    // APLICAR GRAVIDADE
    velocidadeY -= gravidade * delta;

    altura += velocidadeY * delta;

    // ATERRISSAR
    if (altura <= 0) {

        altura = 0;

        velocidadeY = 0;

        pulosDisponiveis = 2;
    }

    mario.style.bottom = altura + 'px';

    requestAnimationFrame(atualizarFisica);
}

// CRIAR OBSTÁCULOS
function criarObstaculo() {

    if (!jogoAtivo) return;

    const pipe = document.createElement('img');

    pipe.src = 'img/pipe.png';

    pipe.classList.add('pipe');

    // ESCOLHER UMA ALTURA ALEATÓRIA
    const alturas = [65, 90, 115];

    const alturaEscolhida =
        alturas[Math.floor(Math.random() * alturas.length)];

    pipe.style.height = alturaEscolhida + 'px';

    // VELOCIDADE PROGRESSIVA
    const velocidade = Math.max(
        1.5,
        2.8 - pontos / 1500
    );

    pipe.style.setProperty(
        '--velocidade',
        velocidade + 's'
    );

    obstacles.appendChild(pipe);

    // REMOVER QUANDO SAIR DA TELA
    pipe.addEventListener('animationend', () => {

        pipe.remove();

    });
}

// GERAR OBSTÁCULOS COM INTERVALOS VARIADOS
function iniciarObstaculos() {

    criarObstaculo();

    function programarProximo() {

        if (!jogoAtivo) return;

        const intervalo = 1600 + Math.random() * 1100;

        gerador = setTimeout(() => {

            criarObstaculo();

            programarProximo();

        }, intervalo);
    }

    programarProximo();
}

// PONTUAÇÃO
function iniciarPontuacao() {

    contador = setInterval(() => {

        if (jogoAtivo) {

            pontos++;

            scoreElement.textContent = pontos;
        }

    }, 100);
}

// COLISÕES
function verificarColisao() {

    colisao = setInterval(() => {

        if (!jogoAtivo) return;

        const posMario = mario.getBoundingClientRect();

        const canos = document.querySelectorAll('.pipe');

        canos.forEach((pipe) => {

            const posPipe = pipe.getBoundingClientRect();

            const bateu =

                posPipe.left < posMario.right - 15 &&

                posPipe.right > posMario.left + 15 &&

                posPipe.top < posMario.bottom - 10 &&

                posPipe.bottom > posMario.top + 10;

            if (bateu) {

                finalizarJogo();

            }
        });

    }, 10);
}

// FINALIZAR JOGO
function finalizarJogo() {

    if (!jogoAtivo) return;

    jogoAtivo = false;

    clearInterval(contador);
    clearTimeout(gerador);
    clearInterval(colisao);

    document.querySelectorAll('.pipe').forEach(pipe => {

        pipe.style.animationPlayState = 'paused';

    });

    gameOver.style.display = 'flex';
}

// REINICIAR
function reiniciar() {

    clearInterval(contador);
    clearTimeout(gerador);
    clearInterval(colisao);

    pontos = 0;

    jogoAtivo = true;

    altura = 0;
    velocidadeY = 0;
    pulosDisponiveis = 2;

    ultimoTempo = 0;

    mario.style.bottom = '0px';

    scoreElement.textContent = '0';

    obstacles.innerHTML = '';

    gameOver.style.display = 'none';

    iniciarPontuacao();
    iniciarObstaculos();
    verificarColisao();

    requestAnimationFrame(atualizarFisica);
}

// INICIAR JOGO
iniciarPontuacao();
iniciarObstaculos();
verificarColisao();

requestAnimationFrame(atualizarFisica);
