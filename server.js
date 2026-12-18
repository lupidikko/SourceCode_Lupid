const express = require('express');
const http = require('http');
const { Server } = require('socket.io');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

// 'public' klasöründeki oyun dosyalarını yayınla
app.use(express.static('public'));

// Bağlı tüm oyuncuları tutan liste
const oyuncular = {};

io.on('connection', (socket) => {
    console.log('Yeni oyuncu bağlandı:', socket.id);

    // Yeni oyuncuya rastgele başlangıç konumu ve renk ver
    oyuncular[socket.id] = {
        x: Math.floor(Math.random() * 500) + 50,
        y: Math.floor(Math.random() * 300) + 50,
        renk: `hsl(${Math.random() * 360}, 80%, 60%)`
    };

    // Mevcut tüm oyuncuları yeni gelene gönder
    socket.emit('mevcutOyuncular', oyuncular);

    // Diğer oyunculara yeni birinin katıldığını haber ver
    socket.broadcast.emit('yeniOyuncu', { id: socket.id, oyuncu: oyuncular[socket.id] });

    // Oyuncu hareket ettiğinde yeni konumunu herkese yay
    socket.on('hareketEt', (konum) => {
        if (oyuncular[socket.id]) {
            oyuncular[socket.id].x = konum.x;
            oyuncular[socket.id].y = konum.y;
            socket.broadcast.emit('oyuncuHareketEtti', { id: socket.id, x: konum.x, y: konum.y });
        }
    });

    // Oyuncu sekmeden çıktığında listeden sil
    socket.on('disconnect', () => {
        delete oyuncular[socket.id];
        io.emit('oyuncuAyrildi', socket.id);
    });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
    console.log(`Sunucu ${PORT} portunda çalışıyor...`);
});
