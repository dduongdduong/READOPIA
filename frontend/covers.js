const BOOK_COVERS = {
    'Đắc Nhân Tâm':                                'assets/covers/dacnhantam.jpg',
    'Tuổi Trẻ Đáng Giá Bao Nhiêu':                 'assets/covers/tuoitredanggiabaonhieu.jpg',
    'Cha Giàu Cha Nghèo':                          'assets/covers/chagiauchangheo.jpg',
    'Tư Duy Nhanh Và Chậm':                        'assets/covers/tuduynhanhvacham.jpg',
    
    'Thấu Hiểu Tiếp Thị':                          'assets/covers/thauhieutiepthi.jpg',
    'Trên Đường Băng':                             'assets/covers/trenduongbang.jpg',
    'Lược Sử Thời Gian':                           'assets/covers/luocsuthoigian.jpg',
    'Sapiens Lược Sử Loài Người':                  'assets/covers/luocsuloainguoi.jpg',
    'Hành Trình Về Phương Đông':                   'assets/covers/hanhtrinhvephuongdong.jpg',

    'Almanach Những Nền Văn Minh Thế Giới':        'assets/covers/nhungnenvanmingthegioi.jpg',
    'Clean Code':                                  'assets/covers/cleancode.jpg',
    'Code Dạo Ký Sự':                              'assets/covers/codedaokisu.jpg',
    'Giải Tích 1':                                 'assets/covers/giaitich1.jpg',
    'Vật Lý Đại Cương':                            'assets/covers/vatlydaicuong.jpg',

    'Cấu Trúc Dữ Liệu Và Giải Thuật':              'assets/covers/cautrucdulieuvagiaithuat.jpg',
    'Tôi Thấy Hoa Vàng Trên Cỏ Xanh':              'assets/covers/toithayhoavangtrencoxanh.jpg',
    'Hạt Giống Tâm Hồn':                           'assets/covers/hatgiongtamhon.jpg',
    'Nhà Giả Kim':                                 'assets/covers/nhagiakim.jpg',
    'Không Gia Đình':                              'assets/covers/khonggiadinh.jpg',

    'Giết Con Chim Nhại':                          'assets/covers/gietconchimnhai.jpg',
    '1984':                                        'assets/covers/1984.jpg',
    'Bắt Trẻ Đồng Xanh':                           'assets/covers/battredongxanh.jpg',
    'Những Cuộc Phiêu Lưu Của Tom Sawyer':         'assets/covers/nhungcuocphieuluucuatomsawyer.jpg',
    'Những Cuộc Phiêu Lưu Của Huckleberry Finn':   'assets/covers/nhungcuocphieuluucuahuckeberryfinn.jpg',
    
    'Hoàng Tử Và Chú Bé Nghèo Khổ':                'assets/covers/hoangtuvachubengheokho.jpg',
    'Lâu Đài Bay Của Pháp Sư Howl':                'assets/covers/laudaibaycuaphapsuhowl.jpg',
    'Dịch Vụ Giao Hàng Của Phù Thủy Kiki':         'assets/covers/dichvugiaohangcuaphuthuykiki.jpg',
    'Mộ Đom Đóm':                                  'assets/covers/modomdom.jpg',
    'Thế Giới Bí Mật Của Arrietty':                'assets/covers/thegioibimatcuaarrietty.jpg',
    
    'Gió Nổi Lên':                                 'assets/covers/gionoi.jpg',
};

/**
 * @param {string} title    
 * @param {string} [dbCover] 
 * @returns {string} 
 */

function getBookCover(title, dbCover) {
    if (dbCover?.startsWith('http')) return dbCover;

    if (title) {
        const titleLower = title.toLowerCase().trim();
        for (const [key, url] of Object.entries(BOOK_COVERS)) {
            if (key.toLowerCase().trim() === titleLower) return url;
        }
        for (const [key, url] of Object.entries(BOOK_COVERS)) {
            if (titleLower.includes(key.toLowerCase()) || key.toLowerCase().includes(titleLower))
                return url;
        }
    }

    return _makePlaceholderCover(title);
}

function _makePlaceholderCover(title) {
    const initial = (title || '?')[0].toUpperCase();
    const COLORS  = ['#7A5C43','#5A7A55','#4A6080','#8A5A5A','#6A5A7A','#5A6A7A'];
    const color   = COLORS[(title || '').charCodeAt(0) % COLORS.length];
    return `data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='300' height='420' viewBox='0 0 300 420'%3E` +
        `%3Crect width='300' height='420' fill='${encodeURIComponent(color)}'/%3E` +
        `%3Crect x='20' y='20' width='260' height='380' fill='none' stroke='rgba(255,255,255,.15)' stroke-width='1'/%3E` +
        `%3Ctext x='150' y='200' text-anchor='middle' dominant-baseline='central' ` +
        `fill='rgba(255,255,255,.9)' font-family='Outfit,sans-serif' font-size='96' font-weight='700'%3E${encodeURIComponent(initial)}%3C/text%3E` +
        `%3Ctext x='150' y='340' text-anchor='middle' fill='rgba(255,255,255,.5)' font-family='Outfit,sans-serif' font-size='14'%3EReadopia%3C/text%3E` +
        `%3C/svg%3E`;
}
