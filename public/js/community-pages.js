const escH = (v) => (typeof window.escapeHtml === 'function' ? window.escapeHtml(v) : String(v == null ? '' : v).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;').replace(/`/g,'&#96;'));
// Tỉnh Táo Online — Trang Cẩm nang, Bài viết & Tạo lớp + Phòng thi QR + Giấy khen danh hiệu

(function () {
  function escSvgXml(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function makeFeedSvgUri(c1, c2, emoji, headline, subline) {
    const safeHeadline = escSvgXml(headline);
    const safeSubline = escSvgXml(subline);
    const safeEmoji = escSvgXml(emoji);
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 450" width="800" height="450">
      <defs>
        <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="${c1}"/>
          <stop offset="100%" stop-color="${c2}"/>
        </linearGradient>
      </defs>
      <rect width="800" height="450" fill="url(#g)"/>
      <circle cx="710" cy="90" r="130" fill="#ffffff" fill-opacity="0.10"/>
      <circle cx="110" cy="390" r="150" fill="#ffffff" fill-opacity="0.08"/>
      <rect x="44" y="44" width="712" height="362" rx="28" fill="#ffffff" fill-opacity="0.10" stroke="#ffffff" stroke-opacity="0.24" stroke-width="2"/>
      <text x="400" y="165" text-anchor="middle" font-size="88">${safeEmoji}</text>
      <text x="400" y="255" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="31" font-weight="800" fill="#ffffff">${safeHeadline}</text>
      <text x="400" y="305" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="21" font-weight="600" fill="#f8fafc" fill-opacity="0.92">${safeSubline}</text>
      <text x="400" y="370" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="14" font-weight="700" fill="#e2e8f0" fill-opacity="0.85">Tỉnh Táo Online · Minh họa SVG tự tạo</text>
    </svg>`;
    return 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(svg);
  }

  const HANDBOOK_ITEMS = [
    { cat: 'password', icon: '🌲', badge: 'Mật khẩu & Xác thực', title: 'Nguyên tắc 4 lớp cho mật khẩu bất khả xâm phạm', tips: ['Dài tối thiểu 10–12 ký tự, ưu tiên cụm từ viết tắt (Passphrase) kèm số & ký tự đặc biệt.', 'Không dùng ngày sinh, số điện thoại, "123456" hay tên đăng nhập.', 'Mỗi tài khoản quan trọng (Email, học tập, mạng xã hội) dùng một mật khẩu riêng.', 'Bật xác thực 2 lớp (2FA) bằng ứng dụng Authenticator hoặc OTP.'] },
    { cat: 'password', icon: '🔐', badge: 'Bảo vệ Thiết bị', title: 'An toàn khi dùng máy tính phòng Tin học / công cộng', tips: ['Luôn chọn "Không bao giờ lưu mật khẩu" khi trình duyệt hỏi.', 'Sử dụng cửa sổ ẩn danh nếu chỉ đăng nhập tạm thời.', 'Đăng xuất (Log out) khỏi tất cả tài khoản trước khi rời chỗ ngồi.'] },
    { cat: 'scam', icon: '🏙️', badge: 'Chống Lừa đảo', title: 'Nhận diện 4 dấu hiệu lừa đảo trực tuyến phổ biến', tips: ['Hù dọa khẩn cấp ("Khóa tài khoản sau 30 phút") để ép nạn nhân mất bình tĩnh.', 'Tên miền giả mạo sai chính tả hoặc đuôi lạ (.xyz, .tk, .top).', 'Yêu cầu chuyển tiền cọc, phí nhận thưởng hoặc hỏi mã OTP / mật khẩu.', 'Gọi Video Deepfake chất lượng mờ, né tránh câu hỏi kiểm chứng đời thực.'] },
    { cat: 'scam', icon: '📱', badge: 'Kiểm chứng Kép', title: 'Quy tắc 3 Không khi nhận tin nhắn mượn tiền / quét QR', tips: ['Không chuyển tiền chỉ qua tin nhắn chat dù đúng ảnh đại diện người thân.', 'Không quét mã QR lạ dán nơi công cộng khi chưa kiểm tra URL đích.', 'Luôn gọi điện trực tiếp vào số di động thật để xác minh trước mọi giao dịch.'] },
    { cat: 'privacy', icon: '🏰', badge: 'Dữ liệu Cá nhân', title: 'Phân biệt dữ liệu Bí mật tuyệt đối và Thông tin chung', tips: ['Giữ bí mật: Mật khẩu, OTP, CCCD, thẻ học sinh, SĐT, địa chỉ nhà, lịch sinh hoạt.', 'Không chụp ảnh đồng phục lộ rõ tên trường + bảng tên đăng công khai cho người lạ.', 'Tắt gắn thẻ vị trí (Geotag) theo thời gian thực khi đi du lịch hoặc ở nhà.'] },
    { cat: 'privacy', icon: '📡', badge: 'Quyền Riêng tư', title: 'Kiểm soát quyền ứng dụng & Cookie trên trình duyệt', tips: ['Từ chối khi app đèn pin, trò chơi đòi quyền Danh bạ, Tin nhắn SMS hoặc Vị trí.', 'Chỉ chấp nhận Cookie thiết yếu (Essential) và từ chối Cookie theo dõi quảng cáo.', 'Tránh đăng nhập ngân hàng hoặc nhập mật khẩu khi dùng Wi-Fi công cộng miễn phí.'] },
    { cat: 'netiquette', icon: '👑', badge: 'Ứng xử Văn minh', title: 'Quy tắc THINK trước khi bình luận hay chia sẻ', tips: ['T (True): Thông tin có đúng sự thật và đã kiểm chứng từ nguồn chính thống chưa?', 'H (Helpful): Có mang lại giá trị tích cực không?', 'I (Inspiring) & N (Necessary): Có cần thiết phải nói lúc này không?', 'K (Kind): Lời nói có tử tế, tôn trọng cảm xúc người khác không?'] },
    { cat: 'netiquette', icon: '🛟', badge: '5 Nút Xử Lý', title: 'Làm gì khi gặp bắt nạt mạng hoặc nội dung xấu?', tips: ['1. Dừng tương tác ngay với tài khoản gây hại.', '2. Không lan truyền, không bình luận cổ vũ hay chia sẻ lại.', '3. Lưu bằng chứng (chụp màn hình tin nhắn, đường link, tên tài khoản).', '4. Báo cáo (Report) + Chặn, và 5. Chia sẻ ngay với cha mẹ, thầy cô hoặc gọi 111.'] },
    { cat: 'copyright', icon: '⛰️', badge: 'Bản quyền Số', title: 'Sử dụng hình ảnh, nhạc và tài liệu đúng luật', tips: ['Không xóa watermark hay nhận tác phẩm của người khác là của mình.', 'Ưu tiên kho tài nguyên miễn phí bản quyền (Creative Commons, Public Domain, YouTube Audio Library).', 'Khi trích dẫn văn bản, phải đặt trong dấu ngoặc kép và ghi rõ tên tác giả, nguồn gốc.'] },
    { cat: 'copyright', icon: '🤖', badge: 'Đạo đức AI', title: 'Ứng xử chuẩn mực khi dùng AI tạo sinh trong học tập', tips: ['Công khai minh bạch phần hỗ trợ của công cụ AI trong bài làm.', 'Luôn tự kiểm chứng lại độ chính xác của thông tin và nguồn dữ liệu AI cung cấp.', 'Không sử dụng phần mềm bẻ khóa (Crack) vì vừa vi phạm bản quyền vừa chứa mã độc.'] }
  ];

  const CHECKLIST_ITEMS = [
    'Đã bật xác thực 2 lớp (2FA) cho email và mạng xã hội chính',
    'Không dùng chung một mật khẩu cho nhiều tài khoản quan trọng',
    'Đã ẩn ngày sinh, SĐT và chuyển bài viết cá nhân sang chế độ Bạn bè',
    'Biết cách chụp màn hình lưu bằng chứng và số Tổng đài 111 miễn phí 24/7',
    'Luôn kiểm tra tên miền HTTPS chính thức trước khi bấm link hoặc quét QR',
    'Luôn ghi nguồn tác giả khi dùng ảnh, nhạc hoặc đoạn trích làm bài thuyết trình'
  ];

  const ARTICLES = [
    {
      id: 'nca-2025-full',
      cat: 'scam',
      badge: 'Báo cáo An ninh mạng',
      icon: '🚨',
      place: 'Hiệp hội An ninh mạng quốc gia',
      image: makeFeedSvgUri('#4f46e5', '#be185d', '🚨', 'BÁO CÁO AN NINH MẠNG 2024–2025', 'Cảnh báo lừa đảo trực tuyến & lộ lọt dữ liệu'),
      title: 'Tấn công lừa đảo trực tuyến sẽ tiếp tục hoành hành trong năm 2025',
      author: 'Ban Công nghệ — Hiệp hội An ninh mạng quốc gia (NCA)',
      date: '16/12/2024',
      readTime: '6 phút đọc',
      summary: 'Báo cáo khảo sát an ninh mạng 2024 với trên 59.000 người tham gia: thiệt hại lừa đảo ước tính 18.900 tỷ đồng, lộ lọt dữ liệu 66,24%, cuộc gọi rác 95,54%, mã độc và dự báo xu hướng AI/IoT năm 2025.',
      paragraphs: [
        'Ngày 16-12, Ban Công nghệ, Hiệp hội An ninh mạng quốc gia đã công bố báo cáo nghiên cứu, khảo sát an ninh mạng 2024. Khảo sát được thực hiện ở khu vực người dùng cá nhân, theo hình thức trực tuyến, từ ngày 28-11 đến 14-12, thu hút trên 59.000 người tham gia.',
        '<h4 class="text-base font-extrabold text-pink-900 pt-2">Lừa đảo trực tuyến: Không gian ảo nhưng thiệt hại là thật</h4>',
        'Lừa đảo trực tuyến tiếp tục hoành hành, gây những hậu quả nặng nề với hàng trăm nghìn người dùng Việt Nam trong năm 2024. Theo khảo sát của Hiệp hội An ninh mạng quốc gia, cứ 220 người dùng thì sẽ có 1 người là nạn nhân của lừa đảo trực tuyến, tỷ lệ là 0,45%. Tổng thiệt hại do lừa đảo trực tuyến gây ra trong năm 2024 ước tính lên tới 18.900 tỷ đồng.',
        'Thực tế cho thấy số nạn nhân bị lừa đảo lớn nhưng số có thể lấy lại được tiền rất nhỏ. Khi bị mắc bẫy lừa đảo, mặc dù 88,98% người dùng cho biết họ đã ngay lập tức cảnh báo, trao đổi với người thân bạn bè, nhưng chỉ có 45,69% người được hỏi trả lời có báo cáo với cơ quan chức năng, đây là tỷ lệ khá thấp.',
        'Theo chuyên gia của Hiệp hội, việc báo cáo với các cơ quan chức năng khi gặp lừa đảo là rất cần thiết để bảo vệ quyền lợi của bản thân nạn nhân và ngăn chặn các hành vi phạm pháp. Thứ nhất, việc báo cáo sẽ giúp cơ quan chức năng có thông tin kịp thời để điều tra, thu thập bằng chứng, từ đó tăng khả năng truy bắt và xử lý các đối tượng lừa đảo. Thứ hai, việc báo cáo cũng có thể giúp người bị hại phục hồi một phần hoặc toàn bộ tài sản bị chiếm đoạt, đặc biệt khi cơ quan chức năng can thiệp sớm và phong tỏa được tài sản liên quan.',
        '<h4 class="text-base font-extrabold text-pink-900 pt-2">Các hình thức lừa đảo phổ biến</h4>',
        'Hình thức tấn công người dùng của các đối tượng lừa đảo rất đa dạng và tinh vi. Trong đó 3 hình thức phổ biến nhất năm 2024 gồm: Dụ dỗ người dùng tham gia các chiêu trò đầu tư giả, hứa hẹn lợi nhuận cao; giả mạo danh tính cơ quan, tổ chức; lừa thông báo trúng thưởng, khuyến mãi lớn.',
        'Theo kết quả khảo sát, 70,72% người dùng từng nhận được lời mời đầu tư tài chính vào các sàn giao dịch không rõ nguồn gốc nhưng cam kết không rủi ro, lợi nhuận cao. 62,08% cho biết gặp phải các cuộc gọi mạo danh cơ quan, tổ chức (công an, tòa án, thuế, ngân hàng…) để thúc giục cài phần mềm hoặc đe dọa phải chuyển tiền để chứng minh trong sạch do liên quan vi phạm pháp luật. 60,01% cho biết nhận được các thông báo trúng thưởng, khuyến mãi cao nhưng thông tin rất mập mờ, bất thường.',
        'Bên cạnh các kịch bản tinh vi, các đối tượng lừa đảo đã sử dụng nhiều công nghệ hiện đại như: Công nghệ trí tuệ nhân tạo Deepfake để tạo video, giọng nói giả mạo nhằm xây dựng lòng tin từ nạn nhân; ứng dụng công cụ tự động (chatbot) để giao tiếp liên tục với nạn nhân; dùng phần mềm chuyên dụng trên máy tính để thực hiện cuộc gọi viễn thông, tiếp cận nhiều người cùng lúc… Việc ứng dụng công nghệ cao khiến cho nhiều nạn nhân khi tiếp xúc các nội dung giả mạo đã không phân biệt được thật - giả, dẫn tới dễ bị mắc lừa.',
        'Ông Vũ Ngọc Sơn, Trưởng ban Công nghệ, Hiệp hội An ninh mạng quốc gia khuyến cáo: “Tấn công lừa đảo trực tuyến sẽ tiếp tục hoành hành trong năm 2025. Bên cạnh các biện pháp từ cơ quan quản lý, người dùng vẫn cần nâng cao cảnh giác, kỹ năng an toàn khi tham gia không gian mạng. Không chia sẻ thông tin cá nhân với những người không quen biết hoặc dịch vụ không tin tưởng. Cần xác minh kỹ lưỡng bất kỳ cuộc gọi hay trao đổi nào liên quan đến chuyển tiền. Sử dụng ứng dụng phòng chống lừa đảo nTrust để lọc và ngăn chặn các số điện thoại lừa đảo, website độc hại”.',
        '<h4 class="text-base font-extrabold text-pink-900 pt-2">Dữ liệu cá nhân: Mồi ngon cho tin tặc</h4>',
        'Năm 2024, tình trạng lộ lọt dữ liệu cá nhân tại Việt Nam tiếp tục diễn biến phức tạp, nghiêm trọng. Có tới 66,24% người dùng xác nhận rằng thông tin của họ từng bị sử dụng trái phép. Có nhiều nguyên nhân dẫn tới tình trạng này, trong đó theo kết quả khảo sát thì 73,99% người dùng nhận định bị lộ lọt do họ cung cấp thông tin khi mua hàng trực tuyến. Bên cạnh đó 62,13% cho rằng nguyên nhân tới từ chia sẻ thông tin trên mạng xã hội và 67% cho rằng lộ lọt trong quá trình sử dụng dịch vụ thiết yếu như nhà hàng, khách sạn, siêu thị.',
        'Theo chuyên gia của Hiệp hội An ninh mạng, đây cũng là những nguyên nhân phổ biến trên thế giới. Một người dùng hiện nay thường có từ 2,3 tài khoản và sử dụng mạng xã hội, truy cập hàng chục trang web thương mại điện tử, cung cấp thông tin cho hàng trăm cửa hàng, khách sạn, siêu thị trong các hoạt động thường ngày. Điều này khiến cho thông tin cá nhân được thu thập, lưu trữ ở hàng trăm hệ thống khác nhau. Trong khi việc đảm bảo an ninh dữ liệu cho các hệ thống này không đồng nhất, có những nguy cơ bị tấn công, rò rỉ dữ liệu từ quy trình vận hành, con người hay lỗ hổng an ninh mạng.',
        'Hiệp hội An ninh mạng khuyến cáo, người dùng nên hạn chế chia sẻ thông tin cá nhân nhạy cảm trên mạng xã hội. Trước khi cung cấp thông tin, cần kiểm tra kỹ lưỡng uy tín của các website và doanh nghiệp. Sử dụng mật khẩu mạnh, khác biệt cho mỗi tài khoản và kích hoạt xác thực hai yếu tố (2FA) để bảo vệ các tài khoản cá nhân.',
        '<h4 class="text-base font-extrabold text-pink-900 pt-2">Cuộc gọi rác: Cuộc chiến chưa hồi kết</h4>',
        'Chỉ có 4,46% người dùng tham gia khảo sát cho biết không bị làm phiền bởi các cuộc gọi rác (spam) trong năm 2024. Có tới 95,54% người dùng đã bị làm phiền bởi các cuộc gọi không mong muốn, trong đó 52,96% thỉnh thoảng bị làm phiền với tần suất trung bình vài cuộc gọi mỗi tháng, 42,58% thường xuyên nhận được cuộc gọi spam hằng tuần.',
        'Thống kê từ hệ thống nTrust, giải pháp phòng chống lừa đảo của hiệp hội, chỉ trong 6 tháng cuối năm 2024 đã ghi nhận 134.000 báo cáo liên quan đến các số điện thoại lừa đảo. Hệ thống nTrust cũng liên tục phải cập nhật mới các số điện thoại lừa đảo, làm phiền, danh sách cập nhật trong năm 2024 lên tới 296.000 số điện thoại spam, lừa đảo.',
        'Chuyên gia Hiệp hội khuyến cáo, người dùng cần cẩn trọng, không bắt chuyện với các cuộc gọi không có số định danh (brand name) hoặc không có trong danh bạ (số lạ). Lưu ý rằng các cơ quan quản lý nhà nước không làm việc với người dân qua điện thoại. Kết thúc ngay cuộc gọi nếu thấy nội dung không liên quan tới nhu cầu của mình để tránh bị lừa đảo. Có thể sử dụng các tính năng chặn cuộc gọi có trên điện thoại, hoặc sử dụng các ứng dụng chặn cuộc gọi spam như nTrust để bảo vệ tự động.',
        '<h4 class="text-base font-extrabold text-pink-900 pt-2">Mã độc tấn công người dùng cá nhân: Mối đe dọa vẫn hiện hữu</h4>',
        'Năm 2024 thế giới đã chứng kiến nhiều xu hướng mới, trong đó có sự chuyển dịch mục tiêu tấn công mã độc từ khu vực cá nhân sang tấn công tổ chức. Tuy nhiên theo ông Vũ Ngọc Sơn, Trưởng ban Công nghệ của Hiệp hội: “Mặc dù mục tiêu có thể là tấn công tổ chức nhưng khi triển khai, các nhóm tin tặc luôn chọn tấn công người dùng để làm bàn đạp đầu tiên. Trong nhiều năm tới, người dùng cá nhân vẫn là mục tiêu ưa thích của các loại mã độc”.',
        'Nguyên nhân phổ biến nhất khiến thiết bị nhiễm mã độc là do người dùng cài đặt ứng dụng từ các nguồn không rõ ràng. Theo Hiệp hội An ninh mạng quốc gia, có tới 31,36% người dùng thừa nhận từng tải phần mềm từ các đường link gửi qua email, chat hoặc mạng xã hội. Những đường dẫn này thường được kẻ xấu ngụy trang dưới dạng các nội dung hấp dẫn như “phần mềm miễn phí” hay “phần mềm bẻ khoá”, người dùng không cảnh giác nên vô tình tự cài đặt mã độc.',
        'Trong năm 2024, thông qua hệ thống nTrust, Hiệp hội An ninh mạng cho biết đã cập nhật trên 875.000 địa chỉ (IP), tên miền (domain) nguy hiểm. Trong đó phần lớn là các địa chỉ, tên miền phát tán mã độc. Chuyên gia khuyến cáo, người dùng cần tránh tải xuống phần mềm từ các nguồn không rõ ràng, đặc biệt không tải từ các đường link nhận được qua chat, email. Khi có nhu cầu cài đặt phần mềm, hãy truy cập trực tiếp các kho ứng dụng chính thống hoặc các website được cung cấp chính thức của nhà sản xuất. Thường xuyên cập nhật hệ điều hành để vá các lỗ hổng, cài đặt các phần mềm diệt virus uy tín và sao lưu dữ liệu định kỳ để giảm thiểu thiệt hại khi bị tấn công.',
        '<h4 class="text-base font-extrabold text-pink-900 pt-2">Nhận định và dự báo năm 2025</h4>',
        'Năm 2025 sẽ tiếp tục chứng kiến sự bùng nổ của các công nghệ mới như trí tuệ nhân tạo (AI), công nghệ chuỗi khối (blockchain), điện toán lượng tử. Các mã độc sẽ có khả năng tự nâng cấp, công nghệ Deepfake được cải tiến và các công cụ AI tạo sinh khác sẽ giúp kẻ xấu tạo nội dung giả mạo khó lường hơn. Điện toán lượng tử, dù còn ở giai đoạn sơ khai, nhưng cũng có khả năng phá vỡ các thuật toán mã hóa truyền thống, gây lo ngại lớn cho việc bảo vệ dữ liệu.',
        'Tin tặc sẽ sử dụng AI để tự động hóa các cuộc tấn công. Công nghệ 5G phát triển sẽ kéo theo số lượng thiết bị IoT tăng mạnh, cùng với đó sẽ có nhiều lỗ hổng bảo mật trên các thiết bị này có thể bị khai thác, từ camera an ninh, đồng hồ thông minh đến thiết bị gia dụng.',
        'Người dùng cá nhân cần trang bị kiến thức, sử dụng các công cụ bảo mật tiên tiến và cẩn trọng hơn trong việc chia sẻ thông tin trên không gian mạng.'
      ]
    },
    {
      id: 'qdnd-2024-799824',
      cat: 'scam',
      badge: 'Báo Quân đội nhân dân',
      icon: '📰',
      place: 'Tổ Tin học · Tỉnh Táo Online',
      image: makeFeedSvgUri('#0284c7', '#1e3a8a', '📰', 'AN TOÀN TRÊN KHÔNG GIAN MẠNG', 'Phòng chống lừa đảo trực tuyến 4.0'),
      title: 'Bảo vệ người dân trước thực trạng lừa đảo trực tuyến trên không gian mạng',
      author: 'Báo Quân đội nhân dân (Tác giả: Hồng Quang)',
      date: '22/10/2024',
      readTime: '3 phút đọc',
      sourceUrl: 'https://www.qdnd.vn/giao-duc-khoa-hoc/tin-tuc/bao-ve-nguoi-dan-truoc-thuc-trang-lua-dao-truc-tuyen-tren-khong-gian-mang-799824',
      summary: 'Tóm tắt hội nghị của Cục An toàn thông tin (Bộ TT&TT) về 4 chuyên đề phòng chống lừa đảo trực tuyến 4.0, giải pháp Make in Việt Nam và chiến dịch nâng cao nhận thức cộng đồng.',
      paragraphs: [
        'Ngày 22-10-2024, Cục An toàn thông tin (Bộ Thông tin và Truyền thông) phối hợp cùng các đơn vị tổ chức hội nghị chuyên đề về bảo vệ người dân và khách hàng trước nạn lừa đảo trực tuyến trên không gian mạng.',
        'Chương trình tập trung vào 4 nội dung trọng tâm: nhận diện và đấu trí với lừa đảo trực tuyến 4.0; bảo vệ lớp mạng trước nội dung xấu độc; bảo đảm an toàn trong giao dịch trực tuyến; và phòng ngừa rủi ro chiếm đoạt tài sản qua tấn công ứng dụng ngân hàng di động.',
        'Phó cục trưởng Cục An toàn thông tin Trần Quang Hưng nhấn mạnh rằng song song với các giải pháp công nghệ Make in Việt Nam từ doanh nghiệp trong nước, việc phổ biến kiến thức và kỹ năng an toàn số cho từng cá nhân là yếu tố then chốt để xây dựng môi trường mạng lành mạnh.',
        'Trong khuôn khổ sự kiện, Cục An toàn thông tin cũng phối hợp phát động chiến dịch sáng tạo nội dung tuyên truyền kỹ năng phòng chống lừa đảo trực tuyến (từ 22-10 đến 22-11-2024) với các chủ đề về tình huống lừa đảo phổ biến và cách tự bảo vệ trên mạng.'
      ]
    }
  ];

  let activeHbCat = 'ALL';
  let hbQuery = '';
  let hbHighlightPhrase = '';

  const HB_CHAPTER_META = {
    'bia-muc-luc': { num: '★', title: 'Giới thiệu & Mục lục', sub: 'Cẩm nang Phòng chống xâm hại trực tuyến', grad: 'from-pink-600 to-indigo-700', accent: 'border-indigo-200 bg-indigo-50 text-indigo-800', dot: 'bg-indigo-500' },
    'mo-dau':      { num: 'MĐ', title: 'Lời mở đầu', sub: 'Mỗi trang là một bài học · Mỗi bài học là một nút xử lý', grad: 'from-indigo-600 to-violet-600', accent: 'border-indigo-200 bg-indigo-50 text-indigo-800', dot: 'bg-indigo-500' },
    'phan-01':     { num: '01', title: 'Nhận ra điều không ổn', sub: 'Dấu hiệu giả mạo, dụ dỗ, đe dọa, xâm phạm riêng tư', grad: 'from-rose-600 to-pink-600', accent: 'border-rose-200 bg-rose-50 text-rose-800', dot: 'bg-rose-500' },
    'phan-02':     { num: '02', title: 'Hiểu để không đổ lỗi', sub: 'Lắng nghe cảm xúc, không im lặng vì sợ hãi', grad: 'from-amber-500 to-orange-600', accent: 'border-amber-200 bg-amber-50 text-amber-800', dot: 'bg-amber-500' },
    'phan-03':     { num: '03', title: 'Khi có chuyện: Biết việc cần làm', sub: '5 nút xử lý: Dừng · Không lan truyền · Lưu bằng chứng · Báo cáo · Chia sẻ', grad: 'from-emerald-600 to-teal-600', accent: 'border-emerald-200 bg-emerald-50 text-emerald-800', dot: 'bg-emerald-500' },
    'phan-04':     { num: '04', title: 'Kết nối để không ai phải một mình', sub: 'Lắng nghe, bảo vệ riêng tư và ứng xử trước khi bấm đăng', grad: 'from-sky-600 to-blue-600', accent: 'border-sky-200 bg-sky-50 text-sky-800', dot: 'bg-sky-500' },
    'phan-05':     { num: '05', title: 'Luôn có người đồng hành', sub: 'Tổng đài 111 và mạng lưới hỗ trợ cộng đồng', grad: 'from-purple-600 to-fuchsia-600', accent: 'border-purple-200 bg-purple-50 text-purple-800', dot: 'bg-purple-500' },
    'phu-luc':     { num: 'PL', title: 'Điều chúng ta cần biết', sub: 'Số liệu nghiên cứu, Deepfake và tài liệu tham khảo', grad: 'from-slate-700 to-slate-900', accent: 'border-slate-300 bg-slate-100 text-slate-800', dot: 'bg-slate-600' }
  };
  const HB_DIVIDER_PAGES = new Set([1, 2, 3, 6, 15, 21, 29, 35, 41, 46, 47]);

  function highlightMatch(text, query) {
    const safe = escH(text);
    const q = (query || '').trim();
    if (!q || q.length < 2) return safe;
    const escReg = q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return safe.replace(new RegExp(`(${escReg})`, 'gi'), '<mark class="rounded bg-amber-200 px-1 py-0.5 font-extrabold text-slate-950">$1</mark>');
  }

  function styleHbBtn(btn, isActive) {
    if (isActive) {
      btn.className = 'hb-cat-btn rounded-xl bg-gradient-to-r from-pink-600 to-rose-500 px-3 py-2 text-left text-[11px] font-extrabold text-white shadow-sm transition';
      const top = btn.querySelector('div:first-child');
      if (top) top.className = 'text-[10px] opacity-90 font-bold';
    } else {
      btn.className = 'hb-cat-btn rounded-xl border border-slate-200 bg-white px-3 py-2 text-left text-[11px] font-bold text-slate-700 hover:border-pink-300 hover:bg-pink-50/50 transition';
      const top = btn.querySelector('div:first-child');
      if (top) top.className = 'text-[10px] text-pink-600 font-extrabold';
    }
  }

  function renderHbParagraph(p, activeMark, isHighlightedTarget) {
    const trimmed = (p || '').trim();
    if (!trimmed) return '';
    const isCalloutHeader = /^(NÚT\s*\d+|NÚT XỬ LÝ|ĐIỀU CẦN NHỚ|5 BƯỚC|TỔNG ĐÀI)/i.test(trimmed);
    const isDontLine = /^KHÔNG\s+[A-ZÀ-Ỹ]/.test(trimmed);
    const htmlTxt = highlightMatch(trimmed, activeMark);

    if (isHighlightedTarget) {
      return `<p data-bolded="1" class="hb-para cursor-pointer rounded-xl bg-amber-200 px-3.5 py-2.5 text-sm font-extrabold leading-relaxed text-slate-950 ring-1 ring-amber-400 shadow-xs transition" title="Bấm để bỏ tô đậm">${htmlTxt}</p>`;
    }
    if (isCalloutHeader) {
      return `<div data-hb-role="callout" class="hb-para cursor-pointer rounded-xl border-l-4 border-indigo-500 bg-indigo-50/90 px-3.5 py-2 text-xs font-extrabold text-indigo-900 transition hover:bg-amber-100" title="Bấm để tô đậm">${htmlTxt}</div>`;
    }
    if (isDontLine) {
      return `<div class="hb-para cursor-pointer rounded-xl border border-rose-200 bg-rose-50/70 px-3 py-2 text-xs font-bold text-rose-900 flex items-start gap-2 transition hover:bg-amber-100" title="Bấm để tô đậm"><span class="shrink-0">⛔</span><span>${htmlTxt}</span></div>`;
    }
    return `<p class="hb-para cursor-pointer rounded-lg px-2 py-1 text-[13px] leading-relaxed text-slate-700 hover:bg-amber-50/90 transition" title="Bấm để tô đậm ghi nhớ">${htmlTxt}</p>`;
  }

  function renderHandbookPage() {
    const grid = document.getElementById('hb-cards-grid');
    if (!grid) return;
    const pages = Array.isArray(window.PDF_HANDBOOK_PAGES) ? window.PDF_HANDBOOK_PAGES : [];
    const q = hbQuery.trim().toLowerCase();
    const activeMark = hbHighlightPhrase || hbQuery.trim();

    const filtered = pages.filter(pg => {
      if (pg.pdfPage === 46) return false;
      const catOk = activeHbCat === 'ALL' || pg.cat === activeHbCat;
      if (!catOk) return false;
      if (!q) {
        if (pg.pdfPage === 1 || pg.pdfPage === 2 || pg.pdfPage === 47) return false;
        return true;
      }
      const hay = `${pg.section} ${pg.bookPages} PDF ${pg.pdfPage} ${pg.title} ${(pg.paragraphs || []).join(' ')}`.toLowerCase();
      return hay.includes(q);
    });

    const statsEl = document.getElementById('hb-stats');
    if (statsEl) {
      const contentCount = filtered.filter(pg => !HB_DIVIDER_PAGES.has(pg.pdfPage)).length;
      statsEl.textContent = q ? `Tìm thấy ${filtered.length} trang phù hợp` : `${contentCount} trang nội dung`;
    }

    if (!filtered.length) {
      grid.innerHTML = `<div class="rounded-2xl border border-dashed border-slate-300 bg-slate-50 py-12 text-center space-y-1">
        <div class="text-2xl">🔎</div>
        <div class="text-sm font-bold text-slate-700">Không tìm thấy trang phù hợp với “${escH(hbQuery)}”</div>
        <div class="text-xs text-slate-500">Thử từ khóa khác như: 111, deepfake, dụ dỗ, bằng chứng, tr. 25</div>
      </div>`;
      return;
    }

    const htmlParts = [];
    for (const pg of filtered) {
      const meta = HB_CHAPTER_META[pg.cat] || HB_CHAPTER_META['mo-dau'];

      if (HB_DIVIDER_PAGES.has(pg.pdfPage)) {
        if (pg.pdfPage === 3 || pg.pdfPage === 1 || pg.pdfPage === 2 || pg.pdfPage === 47) continue;
        htmlParts.push(`
          <div id="hb-pdf-page-${pg.pdfPage}" class="relative overflow-hidden rounded-2xl bg-gradient-to-r ${meta.grad} px-6 py-5 text-white shadow-md flex items-center justify-between gap-4">
            <div class="space-y-0.5">
              <div class="text-[10px] font-extrabold uppercase tracking-widest text-white/80">Bắt đầu chương • ${escH(pg.bookPages)} (PDF tr. ${pg.pdfPage})</div>
              <h3 class="text-lg sm:text-xl font-black tracking-tight">${escH(meta.title)}</h3>
              <p class="text-xs text-white/90">${escH(meta.sub)}</p>
            </div>
            <div class="shrink-0 text-4xl sm:text-5xl font-black leading-none text-white/25 select-none">${meta.num}</div>
          </div>
        `);
        continue;
      }

      const cleanTitle = (pg.title || '').replace(/^\(\s*|\s*\)$/g, '').trim();
      const bodyParas = (pg.paragraphs || []).filter((p, idx) => {
        const t = (p || '').trim();
        if (!t || t.length <= 2) return false;
        if (idx === 0 && t.toLowerCase() === cleanTitle.toLowerCase()) return false;
        return true;
      });

      htmlParts.push(`
        <article id="hb-pdf-page-${pg.pdfPage}" data-pdf-page="${pg.pdfPage}" class="hb-pdf-card mx-auto w-full rounded-2xl border border-slate-200/90 bg-white p-5 sm:p-6 shadow-xs hover:shadow-md hover:border-indigo-200 transition space-y-3">
          <header class="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-slate-100">
            <div class="inline-flex items-center gap-2">
              <span class="h-2.5 w-2.5 rounded-full ${meta.dot}"></span>
              <span class="rounded-full border px-2.5 py-0.5 text-[10px] font-extrabold ${meta.accent}">${escH(meta.title)}</span>
            </div>
            <span class="rounded-full bg-slate-100 px-2.5 py-1 text-[10px] font-extrabold text-slate-600">📄 ${escH(pg.bookPages)} · PDF tr. ${pg.pdfPage}</span>
          </header>

          <h3 class="text-base sm:text-lg font-black text-slate-900 leading-snug tracking-tight">${highlightMatch(cleanTitle, activeMark)}</h3>

          <div class="space-y-2">
            ${bodyParas.map(p => {
              const isMarkTarget = Boolean(hbHighlightPhrase && p.toLowerCase().includes(hbHighlightPhrase.toLowerCase().slice(0, 26)));
              return renderHbParagraph(p, activeMark, isMarkTarget);
            }).join('')}
          </div>
        </article>
      `);
    }

    grid.innerHTML = htmlParts.join('');

    if (!grid.dataset.hbParaBound) {
      grid.dataset.hbParaBound = '1';
      grid.addEventListener('click', (e) => {
        const p = e.target.closest('.hb-para');
        if (!p) return;
        const on = !p.dataset.bolded;
        if (on) {
          p.dataset.oldCls = p.className;
          p.dataset.bolded = '1';
          p.className = 'hb-para cursor-pointer rounded-xl bg-amber-200 px-3.5 py-2.5 text-sm font-extrabold leading-relaxed text-slate-950 ring-1 ring-amber-400 shadow-xs transition';
        } else {
          delete p.dataset.bolded;
          if (p.dataset.oldCls) p.className = p.dataset.oldCls;
        }
      });
    }

    const chkEl = document.getElementById('hb-checklist');
    if (chkEl) {
      let saved = [];
      try { saved = JSON.parse(localStorage.getItem('dca_hb_checklist_v1') || '[]'); } catch (e) {}
      chkEl.innerHTML = CHECKLIST_ITEMS.map((txt, i) => `
        <label class="flex items-start gap-2.5 rounded-xl border border-pink-100 bg-pink-50/40 p-3 text-xs font-semibold text-slate-800 cursor-pointer hover:bg-pink-50">
          <input type="checkbox" data-i="${i}" class="hb-chk mt-0.5 h-4 w-4 accent-pink-600" ${saved.includes(i) ? 'checked' : ''} />
          <span>${txt}</span>
        </label>
      `).join('');

      const updateScore = () => {
        const checked = [...document.querySelectorAll('.hb-chk:checked')].map(el => Number(el.dataset.i));
        try { localStorage.setItem('dca_hb_checklist_v1', JSON.stringify(checked)); } catch (e) {}
        const pct = Math.round((checked.length / CHECKLIST_ITEMS.length) * 100);
        const sc = document.getElementById('hb-check-score');
        if (sc) sc.textContent = `🛡️ An toàn: ${checked.length}/${CHECKLIST_ITEMS.length} (${pct}%)`;
      };
      chkEl.querySelectorAll('.hb-chk').forEach(c => c.addEventListener('change', updateScore));
      updateScore();
    }
  }
  window.renderHandbookPage = renderHandbookPage;

  window.jumpToHandbookPage = function(pdfPage, highlightText) {
    activeHbCat = 'ALL';
    hbQuery = '';
    hbHighlightPhrase = (highlightText || '').trim();
    const searchInput = document.getElementById('hb-search');
    if (searchInput) searchInput.value = '';
    document.querySelectorAll('.hb-cat-btn').forEach(b => styleHbBtn(b, b.dataset.cat === 'ALL'));
    const tabBtn = document.querySelector('.nav-btn[data-tab="handbook"]');
    if (tabBtn) tabBtn.click();
    setTimeout(() => {
      renderHandbookPage();
      const target = document.getElementById(`hb-pdf-page-${pdfPage}`);
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'center' });
        target.classList.add('ring-2', 'ring-amber-400', 'bg-amber-50/40');
        setTimeout(() => target.classList.remove('ring-2', 'ring-amber-400'), 3500);
      }
    }, 60);
  };

  const PROPAGANDA_MATERIALS = [
    {
      id: 'mat-password-poster',
      cat: 'password',
      icon: '📢',
      place: 'Tổ Tin học · Tỉnh Táo Online',
      image: makeFeedSvgUri('#059669', '#0f766e', '🔐', '5 NGUYÊN TẮC MẬT KHẨU AN TOÀN', 'Dài 12+ ký tự · Không dùng chung · Bật 2FA'),
      typeLabel: 'Poster tuyên truyền',
      badge: 'Bảo mật Tài khoản',
      title: 'Bộ Poster: 5 Nguyên tắc Vàng An toàn Mật khẩu học đường',
      summary: 'Tài liệu treo bảng tin lớp học và trình chiếu sinh hoạt dưới cờ giúp học sinh ghi nhớ cách đặt mật khẩu mạnh và bật 2FA.',
      author: 'CLB An toàn số Tỉnh Táo Online',
      date: '12/2025',
      readTime: 'Tài liệu in A4/A3',
      points: [
        '1. Độ dài tối thiểu 12 ký tự: kết hợp chữ hoa, chữ thường, số và ký hiệu đặc biệt.',
        '2. Mỗi tài khoản một mật khẩu riêng — tuyệt đối không dùng chung mật khẩu Email, Facebook, Ngân hàng.',
        '3. Bật xác thực hai yếu tố (2FA) bằng ứng dụng Authenticator hoặc khóa bảo mật.',
        '4. Không lưu mật khẩu trên máy tính công cộng, phòng tin học hoặc trình duyệt lạ.',
        '5. Không bao giờ chia sẻ mật khẩu hay mã OTP cho bất kỳ ai, kể cả người tự xưng thầy cô hoặc cán bộ.'
      ]
    },
    {
      id: 'mat-scam-flyer',
      cat: 'scam',
      icon: '🛡️',
      place: 'Ban Truyền thông · Tỉnh Táo Online',
      image: makeFeedSvgUri('#e11d48', '#9f1239', '🛡️', '3 CHIÊU LỪA ĐẢO PHỔ BIẾN', 'Giả danh · Đầu tư ảo · Trúng thưởng giả'),
      typeLabel: 'Tờ rơi cảnh báo',
      badge: 'Phòng chống Lừa đảo',
      title: 'Tờ rơi: Nhận diện 3 Chiêu lừa đảo trực tuyến phổ biến 2025',
      summary: 'Tóm tắt trực quan các dấu hiệu nhận biết cuộc gọi giả danh công an/ngân hàng, sàn đầu tư ảo và tin nhắn trúng thưởng.',
      author: 'Ban Truyền thông An ninh mạng học đường',
      date: '12/2025',
      readTime: 'Tờ rơi 2 mặt',
      points: [
        'Chiêu 1 – Giả danh cơ quan chức năng: Gọi video mặc sắc phục, dọa liên quan vụ án, yêu cầu cài app lạ hoặc chuyển tiền "chứng minh trong sạch".',
        'Chiêu 2 – Đầu tư tài chính, việc nhẹ lương cao: Cam kết lợi nhuận cao, không rủi ro, nạp tiền càng nhiều càng mất trắng.',
        'Chiêu 3 – Trúng thưởng, khuyến mãi giả: Gửi link lạ giống trang chính thức để đánh cắp mật khẩu và mã OTP.',
        'Quy tắc xử lý: Dừng lại ngay — Không chuyển tiền — Không bấm link — Gọi ngay cho cha mẹ/thầy cô và báo cơ quan Công an.'
      ]
    },
    {
      id: 'mat-privacy-checklist',
      cat: 'privacy',
      icon: '🏰',
      place: 'Tổ Tin học · Tỉnh Táo Online',
      image: makeFeedSvgUri('#2563eb', '#4338ca', '🏰', 'CHECKLIST 3 KHÔNG DỮ LIỆU', 'Giữ kín CCCD · SĐT · Định vị GPS'),
      typeLabel: 'Cẩm nang lớp học',
      badge: 'Bảo vệ Dữ liệu',
      title: 'Checklist "3 Không" khi chia sẻ thông tin cá nhân trên mạng xã hội',
      summary: 'Hướng dẫn học sinh kiểm tra quyền riêng tư tài khoản mạng xã hội, tránh lộ CCCD, số điện thoại, vị trí và lịch trình cá nhân.',
      author: 'Tổ Tin học – Tỉnh Táo Online',
      date: '11/2025',
      readTime: 'Checklist 5 phút',
      points: [
        'KHÔNG đăng ảnh thẻ học sinh, CCCD, vé máy bay, bảng điểm có mã số cá nhân lên mạng.',
        'KHÔNG bật định vị GPS công khai khi check-in tại nhà riêng hoặc trường học.',
        'KHÔNG cấp quyền truy cập danh bạ, ảnh, micro cho các ứng dụng hoặc mini-app không rõ nguồn gốc.',
        'Kiểm tra lại danh sách bạn bè, đặt chế độ "Chỉ bạn bè" cho bài viết cá nhân mỗi tháng một lần.'
      ]
    },
    {
      id: 'mat-kindness-guide',
      cat: 'netiquette',
      icon: '💖',
      place: 'Đội Tình nguyện · Tỉnh Táo Online',
      image: makeFeedSvgUri('#db2777', '#7e22ce', '💖', 'NGHĨ TRƯỚC KHI BÌNH LUẬN', 'Ứng xử văn minh · Không bắt nạt mạng'),
      typeLabel: 'Infographic tuyên truyền',
      badge: 'Ứng xử & Tâm lý số',
      title: 'Thông điệp: Nghĩ trước khi bình luận — Nói không với bắt nạt mạng',
      summary: 'Bộ thông điệp truyền thông giúp xây dựng văn hóa ứng xử văn minh, tôn trọng bản quyền và biết cách hỗ trợ bạn bè khi bị công kích trực tuyến.',
      author: 'Đội Tình nguyện Công dân số',
      date: '11/2025',
      readTime: 'Bộ ấn phẩm số',
      points: [
        'Tạm dừng 10 giây trước khi bấm Gửi: lời nói trên mạng để lại tổn thương thật ngoài đời.',
        'Không chia sẻ tin đồn chưa kiểm chứng, ảnh chế bôi nhọ hay video bạo lực học đường.',
        'Khi thấy bạn bị bắt nạt mạng: chụp màn hình làm bằng chứng, báo ngay cho giáo viên chủ nhiệm hoặc phụ huynh.',
        'Tôn trọng bản quyền tác giả: luôn ghi nguồn khi sử dụng hình ảnh, bài viết hoặc sản phẩm AI.'
      ]
    }
  ];


  const SOCIAL_VIDEOS = [
    {
      id: 'vid-cac-hinh-thuc-lua-dao',
      cat: 'scam',
      icon: '🎬',
      badge: 'Phòng chống Lừa đảo',
      title: 'Cảnh giác sập bẫy các hình thức lừa đảo trực tuyến',
      author: 'Kênh Video An toàn số · Tỉnh Táo Online',
      place: 'Thư viện Video · Google Drive',
      date: 'Video tuyên truyền',
      localSrc: 'videos/cac-hinh-thuc-lua-dao-truc-tuyen.mp4',
      driveId: '1g6bssX759PHTkgVMyeJNN2awOB9ot2Cd',
      driveUrl: 'https://drive.google.com/file/d/1g6bssX759PHTkgVMyeJNN2awOB9ot2Cd/view?usp=drivesdk',
      summary: 'Điểm mặt 5 chiêu trò lừa đảo trực tuyến phổ biến hiện nay: giả mạo sàn TMĐT tuyển cộng tác viên làm nhiệm vụ, giả danh cơ quan chức năng/nhà mạng, cuộc gọi đầu số quốc tế & giả nhân viên bưu điện yêu cầu đặt cọc, chiếm tài khoản mạng xã hội nhắn mượn tiền và bẫy tín dụng đen/đầu tư tiền ảo.',
      highlights: [
        'Giả mạo sàn TMĐT (Shopee, Lazada, Tiki) tuyển cộng tác viên nạp tiền làm nhiệm vụ nhận hoa hồng rồi chiếm đoạt.',
        'Giả danh công an, viện kiểm sát, nhà mạng đọc số CCCD để hù dọa vi phạm và ép chuyển khoản khẩn cấp.',
        'Cuộc gọi đầu số quốc tế gây trừ cước hoặc giả nhân viên bưu điện yêu cầu đặt cọc nhận bưu phẩm nước ngoài.',
        'Chiếm quyền tài khoản Facebook, Zalo, Telegram rồi nhắn tin lừa đảo bạn bè, người thân.',
        'Quảng cáo tín dụng đen, đầu tư tiền ảo (crypto), đa cấp, nhị phân trên web và tin nhắn rác.'
      ]
    },
    {
      id: 'vid-bay-lua-qua-loi-moi',
      cat: 'scam',
      icon: '🎬',
      badge: 'Phòng chống Lừa đảo',
      title: 'Bẫy lừa qua lời mời bình chọn cuộc thi trực tuyến',
      author: 'Kênh Video An toàn số · Tỉnh Táo Online',
      place: 'Thư viện Video · Google Drive',
      date: 'Video tuyên truyền',
      localSrc: 'videos/bay-lua-qua-loi-moi.mp4',
      driveId: '1ILeEBOuep0dy83c-faj3WIzjGpsnrqPe',
      driveUrl: 'https://drive.google.com/file/d/1ILeEBOuep0dy83c-faj3WIzjGpsnrqPe/view?usp=drivesdk',
      summary: 'Chỉ một cú click bình chọn cho cuộc thi thiếu nhi qua đường link giả mạo giao diện đăng nhập Facebook, kẻ gian có thể đánh cắp tài khoản và mạo danh nhắn tin mượn tiền người thân. Luôn nhớ nguyên tắc "Kiểm trước, tin sau" và gọi điện thoại xác minh.',
      highlights: [
        'Kẻ xấu tạo website giả mạo cuộc thi thiếu nhi, đôi khi dùng tên miền gây nhầm lẫn và yêu cầu đăng nhập Facebook để tính phiếu.',
        'Giao diện đăng nhập giả giống hệt Facebook nhằm đánh cắp số điện thoại/email và mật khẩu.',
        'Sau khi chiếm tài khoản, đối tượng đọc tin nhắn Messenger để bắt chước cách nói chuyện rồi nhắn mượn tiền bạn bè, người thân.',
        'Nguyên tắc vàng: Tuyệt đối không đăng nhập tài khoản qua link bình chọn lạ; luôn gọi điện xác minh trực tiếp nếu có tin nhắn mượn tiền.'
      ]
    },
    {
      id: 'vid-quy-tac-6-khong',
      cat: 'netiquette',
      icon: '🎬',
      badge: 'Ứng xử & Tâm lý số',
      title: 'Quy tắc "6 Không" trên không gian mạng',
      author: 'Kênh Video An toàn số · Tỉnh Táo Online',
      place: 'Thư viện Video · Google Drive',
      date: 'Video tuyên truyền',
      localSrc: 'videos/quy-tac-6-khong-tren-khong-gian-mang.mp4',
      driveId: '1LtbF-AAjLM_bX3gzKvJn8W-vks2_4Jtg',
      driveUrl: 'https://drive.google.com/file/d/1LtbF-AAjLM_bX3gzKvJn8W-vks2_4Jtg/view?usp=drivesdk',
      summary: 'Video tuyên truyền ngắn gọn, trực quan giúp học sinh ghi nhớ và thực hành Quy tắc "6 Không" để tự bảo vệ bản thân, phòng tránh rủi ro và ứng xử văn minh trên không gian mạng.',
      highlights: [
        'Chủ động bảo vệ thông tin cá nhân, mật khẩu và quyền riêng tư khi tham gia mạng xã hội.',
        'Không bấm đường link lạ, không tin lời mời gọi bất thường và không lan truyền thông tin chưa kiểm chứng.',
        'Giữ thái độ tôn trọng, văn minh khi giao tiếp trực tuyến và báo ngay cho người lớn đáng tin cậy khi gặp sự cố.'
      ]
    },
    {
      id: 'vid-lua-dao-trung-thuong',
      cat: 'scam',
      icon: '🎬',
      badge: 'Phòng chống Lừa đảo',
      title: 'Cảnh giác với chiêu trò lừa đảo trúng thưởng',
      author: 'Kênh Video An toàn số · Tỉnh Táo Online',
      place: 'Thư viện Video · Google Drive',
      date: 'Video tuyên truyền',
      localSrc: 'videos/lua-dao-trung-thuong.mp4',
      driveId: '1GdwVs4GBS8k-eGQ4689oghi1L51BeS7_',
      driveUrl: 'https://drive.google.com/file/d/1GdwVs4GBS8k-eGQ4689oghi1L51BeS7_/view?usp=drivesdk',
      summary: 'Khi bất ngờ nhận tin nhắn báo trúng thưởng dù chưa từng tham gia chương trình nào, học sinh tuyệt đối không bấm vào đường link lạ và không chia sẻ thông tin cá nhân.',
      highlights: [
        'Tỉnh táo tự kiểm tra: mình có thực sự tham gia chương trình quay thưởng đó hay không?',
        'Tuyệt đối không nhấp vào đường link lạ đi kèm tin nhắn trúng thưởng.',
        'Không cung cấp họ tên, số điện thoại, mã OTP, tài khoản ngân hàng hay đóng bất kỳ khoản phí nhận thưởng nào.'
      ]
    },
    {
      id: 'vid-kiem-soat-du-lieu',
      cat: 'privacy',
      icon: '🎬',
      badge: 'Bảo vệ Dữ liệu',
      title: '6 quyền kiểm soát dữ liệu cá nhân người dùng cần biết',
      author: 'Kênh Video An toàn số · Tỉnh Táo Online',
      place: 'Thư viện Video · Google Drive',
      date: 'Video tuyên truyền',
      localSrc: 'videos/kiem-soat-du-lieu-ca-nhan.mp4',
      driveId: '1i1LEr9zJOQG_tPn4sv7qyEgD4efHLbfY',
      driveUrl: 'https://drive.google.com/file/d/1i1LEr9zJOQG_tPn4sv7qyEgD4efHLbfY/view?usp=drivesdk',
      summary: 'Tìm hiểu 6 quyền cơ bản giúp mỗi người dân làm chủ dữ liệu cá nhân trên không gian mạng cùng trách nhiệm minh bạch của mạng xã hội — không thu thập trái phép và không được yêu cầu chụp ảnh thẻ CCCD để xác thực tài khoản.',
      highlights: [
        'Quyền được biết dữ liệu cá nhân của mình được sử dụng như thế nào và quyền đồng ý hoặc không đồng ý cho phép sử dụng.',
        'Quyền xem, chỉnh sửa dữ liệu cá nhân và quyền yêu cầu cung cấp, xóa hoặc hạn chế sử dụng dữ liệu.',
        'Quyền khiếu nại, khởi kiện yêu cầu bồi thường thiệt hại và yêu cầu cơ quan có thẩm quyền bảo vệ dữ liệu cá nhân.',
        'Mạng xã hội và dịch vụ trực tuyến phải thông báo rõ ràng dữ liệu thu thập, không được yêu cầu chụp ảnh thẻ CCCD để xác thực tài khoản.'
      ]
    }
  ];

  window.fallbackDriveVideo = function(videoEl, driveId, title) {
    if (!videoEl || !videoEl.parentElement || !driveId) return;
    const safeTitle = String(title || 'Video tuyên truyền').replace(/"/g, '&quot;');
    videoEl.parentElement.innerHTML = `<iframe src="https://drive.google.com/file/d/${encodeURIComponent(driveId)}/preview" title="${safeTitle}" class="h-full w-full border-0" allow="autoplay; fullscreen" allowfullscreen loading="lazy"></iframe>`;
  };

  function buildSocialVideoPlayerHtml(v) {
    const useDriveDirect = !!window.__IS_STANDALONE_HTML__ || !v.localSrc;
    const safeTitle = escSocial(v.title);
    if (useDriveDirect) {
      return `<div class="w-full aspect-video bg-slate-950 overflow-hidden"><iframe src="https://drive.google.com/file/d/${encodeURIComponent(v.driveId)}/preview" title="${safeTitle}" class="h-full w-full border-0" allow="autoplay; fullscreen" allowfullscreen loading="lazy"></iframe></div>`;
    }
    return `<div class="w-full aspect-video bg-slate-950 overflow-hidden"><video controls playsinline preload="metadata" class="h-full w-full object-contain bg-slate-950" src="${escSocial(v.localSrc)}" onerror="window.fallbackDriveVideo && window.fallbackDriveVideo(this, '${escSocial(v.driveId)}', '${safeTitle}')"></video></div>`;
  }

  function escSocial(s) {
    return String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function getPosterSvg(preset) {
    if (preset === 'listen') {
      return `<svg viewBox="0 0 480 220" class="w-full h-44 object-cover rounded-xl border border-indigo-200 bg-gradient-to-br from-amber-50 via-pink-50 to-indigo-100" xmlns="http://www.w3.org/2000/svg">
        <rect width="480" height="220" fill="#fef3c7"/>
        <circle cx="95" cy="135" r="46" fill="#fde68a" stroke="#92400e" stroke-width="3"/>
        <circle cx="80" cy="128" r="5" fill="#1e293b"/><circle cx="110" cy="128" r="5" fill="#1e293b"/>
        <path d="M84 146 Q95 156 106 146" stroke="#be123c" stroke-width="3" fill="none" stroke-linecap="round"/>
        <circle cx="185" cy="155" r="34" fill="#fed7aa" stroke="#9a3412" stroke-width="3"/>
        <circle cx="175" cy="150" r="4" fill="#1e293b"/><circle cx="195" cy="150" r="4" fill="#1e293b"/>
        <path d="M178 164 Q185 170 192 164" stroke="#be123c" stroke-width="2.5" fill="none" stroke-linecap="round"/>
        <path d="M142 96 C142 84 158 84 158 96 C158 84 174 84 174 96 C174 110 158 122 158 122 C158 122 142 110 142 96 Z" fill="#f43f5e"/>
        <text x="235" y="68" font-family="Segoe UI,Arial,sans-serif" font-size="20" font-weight="800" fill="#be185d">KHI GẶP KHÓ KHĂN</text>
        <text x="235" y="102" font-family="Segoe UI,Arial,sans-serif" font-size="22" font-weight="900" fill="#1e3a8a">HÃY TÌM ĐẾN</text>
        <text x="235" y="136" font-family="Segoe UI,Arial,sans-serif" font-size="22" font-weight="900" fill="#047857">NGƯỜI ĐÁNG TIN CẬY!</text>
        <text x="235" y="172" font-family="Segoe UI,Arial,sans-serif" font-size="13" font-weight="700" fill="#475569">Việc đầu tiên của giúp đỡ là lắng nghe</text>
      </svg>`;
    }
    if (preset === 'password') {
      return `<svg viewBox="0 0 480 220" class="w-full h-44 object-cover rounded-xl border border-emerald-200" xmlns="http://www.w3.org/2000/svg">
        <rect width="480" height="220" fill="#ecfdf5"/>
        <rect x="34" y="55" width="90" height="110" rx="18" fill="#10b981"/>
        <circle cx="79" cy="105" r="14" fill="#fef3c7"/>
        <rect x="74" y="114" width="10" height="24" rx="4" fill="#fef3c7"/>
        <text x="148" y="84" font-family="Segoe UI,Arial,sans-serif" font-size="21" font-weight="900" fill="#065f46">MẬT KHẨU MẠNH</text>
        <text x="148" y="116" font-family="Segoe UI,Arial,sans-serif" font-size="18" font-weight="800" fill="#047857">12+ KÝ TỰ · KHÔNG DÙNG CHUNG</text>
        <text x="148" y="150" font-family="Segoe UI,Arial,sans-serif" font-size="15" font-weight="700" fill="#0f766e">🔐 Bật xác thực 2 bước (2FA) ngay!</text>
      </svg>`;
    }
    if (preset === 'noshare') {
      return `<svg viewBox="0 0 480 220" class="w-full h-44 object-cover rounded-xl border border-rose-200" xmlns="http://www.w3.org/2000/svg">
        <rect width="480" height="220" fill="#fff1f2"/>
        <circle cx="82" cy="110" r="46" fill="#e11d48"/>
        <text x="82" y="124" text-anchor="middle" font-size="42">🛡️</text>
        <text x="148" y="84" font-family="Segoe UI,Arial,sans-serif" font-size="21" font-weight="900" fill="#9f1239">BẢO VỆ DỮ LIỆU CÁ NHÂN</text>
        <text x="148" y="118" font-family="Segoe UI,Arial,sans-serif" font-size="16" font-weight="800" fill="#be123c">Không chia sẻ Tên thật · Trường lớp · SĐT</text>
        <text x="148" y="150" font-family="Segoe UI,Arial,sans-serif" font-size="15" font-weight="700" fill="#475569">🔒 Giữ bí mật mã OTP & thông tin riêng tư</text>
      </svg>`;
    }
    return '';
  }

  const DEFAULT_CREATIONS = [];

  let activeSocialTab = 'all';
  const CAT_LABELS = {
    password: 'Bảo mật Tài khoản',
    scam: 'Phòng chống Lừa đảo',
    privacy: 'Bảo vệ Dữ liệu',
    netiquette: 'Ứng xử & Tâm lý số',
    copyright: 'Bản quyền & AI'
  };

  function loadUserCreations() {
    try {
      const raw = localStorage.getItem('dh_social_creations');
      if (raw) {
        const arr = JSON.parse(raw);
        if (Array.isArray(arr) && arr.length) return arr;
      }
    } catch (e) {}
    return DEFAULT_CREATIONS.map(x => ({ ...x }));
  }

  function saveUserCreations(list) {
    try { localStorage.setItem('dh_social_creations', JSON.stringify(list)); } catch (e) {}
    if (typeof window.renderRealUserStats === "function") window.renderRealUserStats();
  }

  function downloadPropagandaMaterial(mat) {
    const htmlDoc = `<!DOCTYPE html><html lang="vi"><head><meta charset="utf-8"><title>${mat.title}</title><style>body{font-family:Segoe UI,Arial,sans-serif;max-width:760px;margin:32px auto;padding:24px;background:#fdf2f8;color:#1e293b}h1{color:#be185d;font-size:24px}ul{line-height:1.8;background:#fff;padding:20px 28px;border-radius:16px;border:2px solid #fbcfe8}li{margin-bottom:8px}.meta{color:#64748b;font-size:13px;margin-bottom:16px}</style></head><body><div>${mat.icon} ${mat.typeLabel} · ${mat.badge}</div><h1>${mat.title}</h1><div class="meta">Tác giả: ${mat.author} • ${mat.date}</div><p>${mat.summary}</p><ul>${mat.points.map(p => `<li>${p}</li>`).join('')}</ul><p style="font-size:12px;color:#64748b;text-align:center;margin-top:24px">Tài liệu tuyên truyền thuộc hệ thống Tỉnh Táo Online – Kết nối an toàn, Không tổn thương</p></body></html>`;
    const blob = new Blob([htmlDoc], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${mat.id}.html`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    if (typeof window.showToast === 'function') window.showToast('Đã tải tài liệu tuyên truyền về máy!', 'success');
  }

  const SOCIAL_STATS_KEY = 'dh_social_post_stats_v1';

  function loadPostStats() {
    try {
      const raw = localStorage.getItem(SOCIAL_STATS_KEY);
      if (raw) {
        const obj = JSON.parse(raw);
        if (obj && typeof obj === 'object') return obj;
      }
    } catch (e) {}
    return {};
  }

  function savePostStats(map) {
    try { localStorage.setItem(SOCIAL_STATS_KEY, JSON.stringify(map)); } catch (e) {}
  }

  const QUICK_COMMENTS_TIEUHOC = [
    'Thông tin rất hữu ích! Cảm ơn nhé! 👍',
    'Em sẽ ghi nhớ và chia sẻ với bố mẹ! 🛡️',
    'Cùng nhau giữ an toàn trên mạng nhé! ✨',
    'Bài viết dễ hiểu quá! ⭐'
  ];

  function detectPersonalInfo(text) {
    const raw = String(text || '');
    if (/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/.test(raw)) {
      return 'Không nhập địa chỉ email trong bình luận!';
    }
    const digitsOnly = raw.replace(/[\s.\-_()/]/g, '');
    if (/\d{9,12}/.test(digitsOnly)) {
      return 'Không nhập số điện thoại hoặc CCCD (9–12 chữ số liên tiếp)!';
    }
    if (/(?:\+?84|0)\d{8,10}/.test(digitsOnly)) {
      return 'Không nhập số điện thoại cá nhân trong bình luận!';
    }
    return null;
  }

  function formatRelativeTime(ts, fallback) {
    if (!ts) return fallback || 'Vừa xong';
    const diffSec = Math.max(0, Math.floor((Date.now() - Number(ts)) / 1000));
    if (diffSec < 60) return 'Vừa xong';
    const diffMin = Math.floor(diffSec / 60);
    if (diffMin < 60) return `${diffMin} phút trước`;
    const diffHr = Math.floor(diffMin / 60);
    if (diffHr < 24) return `${diffHr} giờ trước`;
    const diffDay = Math.floor(diffHr / 24);
    return `${diffDay} ngày trước`;
  }

  function getCurrentCommentIdentity() {
    const st = window.state && window.state.student;
    if (st && st.nickname && st.nickname !== 'AnhHungSo') {
      return { author: st.nickname, avatar: st.avatar || '🙂' };
    }
    return { author: 'Bạn nhỏ ẩn danh', avatar: '🙂' };
  }

  function isPrimaryStudent() {
    const lvl = (window.state && (window.state.student?.school_level || window.state.schoolLevel)) || '';
    return lvl === 'tieuhoc';
  }

  const SOCIAL_REACTIONS = [
    { id: 'like',  label: 'Thích',         color: '#1877F2', img: '/assets/reactions/like.png' },
    { id: 'love',  label: 'Yêu thích',     color: '#F33E58', img: '/assets/reactions/love.png' },
    { id: 'care',  label: 'Thương thương', color: '#D97706', img: '/assets/reactions/care.png' },
    { id: 'haha',  label: 'Haha',          color: '#D97706', img: '/assets/reactions/haha.png' },
    { id: 'sad',   label: 'Buồn',          color: '#2563EB', img: '/assets/reactions/sad.png' },
    { id: 'angry', label: 'Phẫn nộ',       color: '#EA580C', img: '/assets/reactions/angry.png' }
  ];

  function getReactionMeta(id) {
    return SOCIAL_REACTIONS.find(r => r.id === id) || null;
  }

  function normalizeReactions(rawReactions, likes, liked, myReaction) {
    const counts = {};
    if (rawReactions && typeof rawReactions === 'object') {
      SOCIAL_REACTIONS.forEach(r => {
        const n = Math.max(0, Number(rawReactions[r.id] || 0));
        if (n > 0) counts[r.id] = n;
      });
    }
    const active = getReactionMeta(myReaction)?.id || (liked ? 'like' : '');
    const sum = Object.values(counts).reduce((a, b) => a + b, 0);
    const totalLikes = Math.max(0, Number(likes || 0));
    if (sum === 0 && totalLikes > 0) {
      counts[active || 'like'] = totalLikes;
    } else if (active && !counts[active]) {
      counts[active] = 1;
    }
    return { counts, myReaction: active };
  }

  function sumReactions(counts) {
    return Object.values(counts || {}).reduce((a, b) => a + Math.max(0, Number(b || 0)), 0);
  }

  function computeNextReactionState(cur, targetReaction) {
    const norm = normalizeReactions(cur.reactions, cur.likes, cur.liked, cur.myReaction);
    const counts = { ...norm.counts };
    const prev = norm.myReaction;
    let nextReaction = '';
    if (targetReaction === '__toggle__') {
      nextReaction = prev ? '' : 'like';
    } else if (getReactionMeta(targetReaction)) {
      nextReaction = prev === targetReaction ? '' : targetReaction;
    }
    if (prev && counts[prev]) {
      counts[prev] = Math.max(0, counts[prev] - 1);
      if (!counts[prev]) delete counts[prev];
    }
    if (nextReaction) {
      counts[nextReaction] = (counts[nextReaction] || 0) + 1;
    }
    const total = sumReactions(counts);
    return {
      ...cur,
      reactions: counts,
      myReaction: nextReaction,
      liked: Boolean(nextReaction),
      likes: total
    };
  }

  function buildReactionSummaryHtml(reactions, totalLikes) {
    const entries = SOCIAL_REACTIONS
      .map(r => ({ ...r, count: Math.max(0, Number((reactions || {})[r.id] || 0)) }))
      .filter(r => r.count > 0)
      .sort((a, b) => b.count - a.count);
    const total = entries.length ? entries.reduce((s, x) => s + x.count, 0) : Math.max(0, Number(totalLikes || 0));
    const topIcons = entries.length
      ? entries.slice(0, 3)
      : [SOCIAL_REACTIONS[0]];
    const titleTip = entries.length
      ? entries.map(x => `${x.label}: ${x.count}`).join(' · ')
      : 'Chưa có cảm xúc nào';
    return `
      <div class="flex items-center gap-1.5 font-semibold text-slate-600" title="${escSocial(titleTip)}">
        <span class="social-react-stack" aria-hidden="true">
          ${topIcons.map(r => `<img src="${r.img}" alt="${escSocial(r.label)}" loading="lazy" />`).join('')}
        </span>
        <span>${total}</span>
      </div>`;
  }

  function spawnReactionBurst(anchorEl, reactionId) {
    const meta = getReactionMeta(reactionId);
    if (!meta || !anchorEl || typeof anchorEl.getBoundingClientRect !== 'function') return;
    const rect = anchorEl.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const spreads = [
      { bx: -34, by: -64, br: -18, sz: 22, delay: 0 },
      { bx: -14, by: -82, br: -8,  sz: 26, delay: 35 },
      { bx: 6,   by: -90, br: 10,  sz: 28, delay: 15 },
      { bx: 26,  by: -76, br: 18,  sz: 23, delay: 55 },
      { bx: 42,  by: -58, br: 24,  sz: 19, delay: 80 }
    ];
    spreads.forEach(sp => {
      const img = document.createElement('img');
      img.src = meta.img;
      img.alt = '';
      img.className = 'social-react-burst';
      img.style.left = `${cx}px`;
      img.style.top = `${cy}px`;
      img.style.width = `${sp.sz}px`;
      img.style.height = `${sp.sz}px`;
      img.style.setProperty('--bx', `${sp.bx}px`);
      img.style.setProperty('--by', `${sp.by}px`);
      img.style.setProperty('--br', `${sp.br}deg`);
      img.style.animationDelay = `${sp.delay}ms`;
      document.body.appendChild(img);
      setTimeout(() => img.remove(), 880 + sp.delay);
    });
  }

  function buildReactionPickerHtml(kind, key, myReaction) {
    const safeKind = escSocial(kind);
    const safeKey = escSocial(key);
    const active = getReactionMeta(myReaction);
    const btnIconHtml = active
      ? `<img src="${active.img}" alt="" class="social-react-btn-img react-anim-${active.id}" aria-hidden="true" />`
      : `<svg class="h-4 w-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 11v9H4a1 1 0 0 1-1-1v-7a1 1 0 0 1 1-1h3Zm0 0 3.6-7.2A1.8 1.8 0 0 1 13.8 5v4h5a2 2 0 0 1 1.9 2.5l-1.5 6.2A2 2 0 0 1 17.3 20H7"/></svg>`;
    const btnStyle = active ? ` style="color:${active.color};"` : '';
    const btnLabel = active ? active.label : 'Thích';
    return `
      <div class="social-react-wrap" data-react-wrap="${safeKey}">
        <div class="social-react-tray" role="group" aria-label="Chọn cảm xúc">
          ${SOCIAL_REACTIONS.map((r, idx) => `
            <button type="button" data-action="react" data-kind="${safeKind}" data-key="${safeKey}" data-reaction="${r.id}" style="--ri:${idx}" aria-label="${escSocial(r.label)}" class="social-react-opt${active && active.id === r.id ? ' is-active' : ''}">
              <span class="social-react-tip">${escSocial(r.label)}</span>
              <img src="${r.img}" alt="${escSocial(r.label)}" loading="lazy" />
            </button>`).join('')}
        </div>
        <button type="button" data-action="like" data-kind="${safeKind}" data-key="${safeKey}" aria-pressed="${active ? 'true' : 'false'}" aria-label="${active ? `Bỏ cảm xúc ${active.label}` : 'Thích hoặc chọn cảm xúc'}" class="flex items-center justify-center gap-1.5 rounded-xl py-2 transition hover:bg-slate-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${active ? 'font-extrabold' : 'text-slate-600'}"${btnStyle}>
          ${btnIconHtml}<span>${escSocial(btnLabel)}</span>
        </button>
      </div>`;
  }

  function getPostStat(key) {
    const map = loadPostStats();
    const s = map[key] || {};
    const norm = normalizeReactions(s.reactions, s.likes, s.liked, s.myReaction);
    const total = sumReactions(norm.counts);
    return {
      likes: total,
      shares: Math.max(0, Number(s.shares || 0)),
      views: Math.max(0, Number(s.views || 0)),
      liked: Boolean(norm.myReaction),
      myReaction: norm.myReaction,
      reactions: norm.counts,
      comments: Array.isArray(s.comments) ? s.comments : []
    };
  }

  function updatePostStat(key, updater) {
    const map = loadPostStats();
    const existing = map[key] || {};
    const norm = normalizeReactions(existing.reactions, existing.likes, existing.liked, existing.myReaction);
    const cur = {
      likes: sumReactions(norm.counts),
      shares: Math.max(0, Number(existing.shares || 0)),
      views: Math.max(0, Number(existing.views || 0)),
      liked: Boolean(norm.myReaction),
      myReaction: norm.myReaction,
      reactions: norm.counts,
      comments: Array.isArray(existing.comments) ? [...existing.comments] : []
    };
    const next = updater(cur);
    const nextNorm = normalizeReactions(next.reactions, next.likes, next.liked, next.myReaction);
    map[key] = {
      likes: sumReactions(nextNorm.counts),
      shares: Math.max(0, Number(next.shares || 0)),
      views: Math.max(0, Number(next.views || 0)),
      liked: Boolean(nextNorm.myReaction),
      myReaction: nextNorm.myReaction,
      reactions: nextNorm.counts,
      comments: Array.isArray(next.comments) ? next.comments : []
    };
    savePostStats(map);
    return map[key];
  }

  function applyReactionToPost(kind, key, reactionId) {
    if (kind === 'creation') {
      const list = loadUserCreations();
      const item = list.find(x => x.id === key);
      if (!item) return null;
      const updated = computeNextReactionState(item, reactionId);
      item.reactions = updated.reactions;
      item.myReaction = updated.myReaction;
      item.liked = updated.liked;
      item.likes = updated.likes;
      saveUserCreations(list);
      return updated;
    }
    return updatePostStat(key, cur => computeNextReactionState(cur, reactionId));
  }

  window.__SOCIAL_REACTIONS__ = {
    list: SOCIAL_REACTIONS,
    getMeta: getReactionMeta,
    getStat: getPostStat,
    apply: applyReactionToPost,
    burst: spawnReactionBurst,
    renderSummary: buildReactionSummaryHtml,
    renderPicker: buildReactionPickerHtml
  };

  function shareSocialContent({ title, summary, url }) {
    const text = `${title}\n${summary || ''}${url ? '\n' + url : ''}\n— Chia sẻ từ Tỉnh Táo Online`;
    if (navigator.share) {
      navigator.share({ title, text, url: url || undefined }).catch(() => {});
    } else if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).catch(() => {});
    }
    if (typeof window.showToast === 'function') window.showToast('Đã sao chép bài viết để chia sẻ!', 'success');
  }

  let activeReaderContext = null;

  function syncReaderActions() {
    const bar = document.getElementById('ar-actions');
    const statsEl = document.getElementById('ar-stats');
    const likeBtn = document.getElementById('ar-like-btn');
    const shareBtn = document.getElementById('ar-share-btn');
    if (!bar || !statsEl || !likeBtn || !shareBtn) return;
    if (!activeReaderContext) {
      bar.classList.add('hidden');
      return;
    }
    bar.classList.remove('hidden');
    let st = { likes: 0, shares: 0, views: 0, liked: false, myReaction: '', reactions: {} };
    if (activeReaderContext.kind === 'post') {
      st = getPostStat(activeReaderContext.key);
    } else if (activeReaderContext.kind === 'creation') {
      const item = loadUserCreations().find(x => x.id === activeReaderContext.key);
      if (item) {
        const norm = normalizeReactions(item.reactions, item.likes, item.liked, item.myReaction);
        st = { likes: sumReactions(norm.counts), shares: Number(item.shares || 0), views: Number(item.views || 0), liked: Boolean(norm.myReaction), myReaction: norm.myReaction, reactions: norm.counts };
      }
    }
    const activeMeta = getReactionMeta(st.myReaction);
    statsEl.innerHTML = `<span class="inline-flex items-center gap-2">${buildReactionSummaryHtml(st.reactions, st.likes)}<span>· ${st.shares} chia sẻ · ${st.views} lượt xem</span></span>`;
    likeBtn.className = activeMeta
      ? 'inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-extrabold shadow-xs transition hover:bg-slate-50'
      : 'inline-flex items-center gap-1.5 rounded-xl border border-blue-200 bg-blue-50 px-3.5 py-2 text-xs font-extrabold text-blue-700 transition hover:bg-blue-100';
    likeBtn.style.color = activeMeta ? activeMeta.color : '';
    likeBtn.innerHTML = activeMeta
      ? `<img src="${activeMeta.img}" alt="" class="social-react-btn-img react-anim-${activeMeta.id}" aria-hidden="true" /><span>${escSocial(activeMeta.label)}</span>`
      : '<svg class="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 11v9H4a1 1 0 0 1-1-1v-7a1 1 0 0 1 1-1h3Zm0 0 3.6-7.2A1.8 1.8 0 0 1 13.8 5v4h5a2 2 0 0 1 1.9 2.5l-1.5 6.2A2 2 0 0 1 17.3 20H7"/></svg><span>Thích</span>';

    let readerTray = document.getElementById('ar-react-strip');
    if (!readerTray) {
      readerTray = document.createElement('div');
      readerTray.id = 'ar-react-strip';
      readerTray.className = 'inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white px-2 py-1 shadow-2xs';
      likeBtn.parentNode?.insertBefore(readerTray, likeBtn.nextSibling);
    }
    readerTray.innerHTML = SOCIAL_REACTIONS.map(r => `
      <button type="button" data-ar-react="${r.id}" title="${escSocial(r.label)}" aria-label="${escSocial(r.label)}" class="social-react-opt !w-7 !h-7${st.myReaction === r.id ? ' is-active' : ''}">
        <span class="social-react-tip">${escSocial(r.label)}</span>
        <img src="${r.img}" alt="${escSocial(r.label)}" class="!w-6 !h-6" />
      </button>`).join('');
    readerTray.querySelectorAll('[data-ar-react]').forEach(rb => {
      rb.onclick = () => {
        const res = applyReactionToPost(activeReaderContext.kind === 'creation' ? 'creation' : 'post', activeReaderContext.key, rb.dataset.arReact);
        if (res && res.myReaction) spawnReactionBurst(rb, res.myReaction);
        syncReaderActions();
        renderArticlesPage();
      };
    });

    likeBtn.onclick = () => {
      const res = applyReactionToPost(activeReaderContext.kind === 'creation' ? 'creation' : 'post', activeReaderContext.key, '__toggle__');
      if (res && res.myReaction) spawnReactionBurst(likeBtn, res.myReaction);
      syncReaderActions();
      renderArticlesPage();
    };
    shareBtn.onclick = () => {
      if (activeReaderContext.kind === 'post') {
        updatePostStat(activeReaderContext.key, cur => ({ ...cur, shares: (cur.shares || 0) + 1 }));
      } else if (activeReaderContext.kind === 'creation') {
        const list = loadUserCreations();
        const item = list.find(x => x.id === activeReaderContext.key);
        if (item) {
          item.shares = (item.shares || 0) + 1;
          saveUserCreations(list);
        }
      }
      shareSocialContent(activeReaderContext.sharePayload || { title: activeReaderContext.title || '' });
      syncReaderActions();
      renderArticlesPage();
    };
  }

  function openReaderModal({ badge, title, meta, bodyHtml, readerContext = null }) {
    document.getElementById('ar-badge').textContent = badge;
    document.getElementById('ar-title').textContent = title;
    document.getElementById('ar-meta').textContent = meta;
    document.getElementById('ar-body').innerHTML = bodyHtml;
    activeReaderContext = readerContext;
    syncReaderActions();
    const reader = document.getElementById('article-reader-panel');
    reader.classList.remove('hidden');
    reader.scrollIntoView({ behavior: 'smooth' });
  }

  const expandedPosts = new Set();
  const openCommentBoxes = new Set();
  let gridDelegationBound = false;

  function renderPostCard({ key, kind, avatar, name, place, date, badge, badgeClass, title, text, image, imageAlt, inlineMediaHtml, likes, liked, myReaction, reactions, shares, views, comments, actionsExtra }) {
    const isExpanded = expandedPosts.has(key);
    const isCmtOpen = openCommentBoxes.has(key);
    const isLong = String(text || '').trim().length > 140;
    const cmts = Array.isArray(comments) ? comments : [];
    const safeKey = escSocial(key);
    const safeTitle = escSocial(title);
    const safeText = escSocial(text);

    let mediaBlock = '';
    if (inlineMediaHtml) {
      mediaBlock = `<div class="mt-3 w-full overflow-hidden bg-slate-50">${inlineMediaHtml}</div>`;
    } else if (image) {
      mediaBlock = `<div class="mt-3 w-full overflow-hidden bg-slate-100 aspect-video"><img src="${escSocial(image)}" alt="${escSocial(imageAlt || title)}" loading="lazy" class="h-full w-full object-cover" /></div>`;
    }

    const toggleMoreHtml = isLong
      ? `<button type="button" data-action="toggle-more" data-key="${safeKey}" aria-expanded="${isExpanded ? 'true' : 'false'}" class="mt-1 text-xs font-extrabold text-slate-500 hover:text-slate-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 rounded">${isExpanded ? 'Thu gọn' : 'Xem thêm'}</button>`
      : '';
    const readFullLinkHtml = isExpanded
      ? `<button type="button" data-action="read" data-kind="${escSocial(kind)}" data-key="${safeKey}" class="ml-3 mt-1 text-xs font-extrabold text-blue-600 hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 rounded">Đọc toàn bài →</button>`
      : '';

    const cmtListHtml = cmts.length
      ? cmts.map(cm => `
          <div class="flex items-start gap-2 rounded-2xl bg-slate-100/90 px-3 py-2">
            <span class="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white text-sm shadow-sm">${escSocial(cm.avatar || '🙂')}</span>
            <div class="min-w-0 flex-1">
              <div class="flex flex-wrap items-baseline gap-1.5">
                <span class="text-xs font-extrabold text-slate-900">${escSocial(cm.author || 'Bạn nhỏ ẩn danh')}</span>
                <span class="text-[10px] font-medium text-slate-400">${escSocial(formatRelativeTime(cm.ts, cm.time))}</span>
              </div>
              <p class="mt-0.5 text-xs leading-relaxed text-slate-700 break-words">${escSocial(cm.text)}</p>
            </div>
          </div>
        `).join('')
      : '<p class="text-xs text-slate-400 px-1">Chưa có bình luận nào. Hãy là người đầu tiên chia sẻ suy nghĩ tích cực!</p>';

    const cmtComposerHtml = isPrimaryStudent()
      ? `<div class="space-y-1.5 pt-1">
           <div class="text-[11px] font-bold text-slate-500">Chọn bình luận mẫu an toàn (dành cho cấp Tiểu học):</div>
           <div class="flex flex-wrap gap-1.5">
             ${QUICK_COMMENTS_TIEUHOC.map(sample => `<button type="button" data-action="quick-cmt" data-kind="${escSocial(kind)}" data-key="${safeKey}" data-text="${escSocial(sample)}" class="rounded-full border border-pink-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-pink-700 hover:bg-pink-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500">${escSocial(sample)}</button>`).join('')}
           </div>
         </div>`
      : `<form data-cmt-form="${safeKey}" data-kind="${escSocial(kind)}" class="flex gap-2 pt-1">
           <input type="text" name="comment" maxlength="200" aria-label="Viết bình luận ẩn danh" placeholder="Viết bình luận ẩn danh..." class="min-w-0 flex-1 rounded-full border border-slate-300 bg-white px-3.5 py-2 text-xs text-slate-800 placeholder-slate-400 focus:border-blue-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500" />
           <button type="submit" aria-label="Gửi bình luận" class="shrink-0 rounded-full bg-blue-600 px-4 py-2 text-xs font-extrabold text-white hover:bg-blue-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500">Gửi</button>
         </form>
         <div data-cmt-err="${safeKey}" class="hidden text-[11px] font-bold text-rose-600 px-2"></div>`;

    return `
      <article class="social-post-card rounded-3xl border border-slate-200/80 bg-white shadow-sm hover:shadow-md transition" data-post-key="${safeKey}">
        <div class="px-4 pt-4">
          <div class="flex items-start justify-between gap-2">
            <div class="flex min-w-0 items-center gap-2.5">
              <div class="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-pink-500 via-purple-500 to-indigo-500 text-lg text-white shadow-sm">${escSocial(avatar)}</div>
              <div class="min-w-0 leading-tight">
                <div class="text-sm font-extrabold text-slate-900 truncate">${escSocial(name)}${place ? `<span class="font-semibold text-slate-500"> · ${escSocial(place)}</span>` : ''}</div>
                <div class="mt-0.5 text-[11px] font-medium text-slate-500">${escSocial(date)} · 🌐 Công khai</div>
              </div>
            </div>
            <span class="shrink-0 rounded-full px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wide ${badgeClass}">${escSocial(badge)}</span>
          </div>

          <button type="button" data-action="read" data-kind="${escSocial(kind)}" data-key="${safeKey}" aria-label="Mở đọc bài ${safeTitle}" class="mt-3 block w-full text-left text-lg font-extrabold leading-snug text-slate-900 hover:text-blue-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 rounded">
            ${safeTitle}
          </button>

          <p class="mt-1.5 text-sm leading-relaxed text-slate-700 break-words ${isExpanded ? '' : 'line-clamp-3'}">${safeText}</p>
          <div class="flex flex-wrap items-center">${toggleMoreHtml}${readFullLinkHtml}</div>
        </div>

        ${mediaBlock}

        <div class="px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 border-b border-slate-200/80 text-xs text-slate-500">
          ${buildReactionSummaryHtml(reactions, likes)}
          <div>${cmts.length} bình luận · ${Number(shares || 0)} chia sẻ · ${Number(views || 0)} lượt xem</div>
        </div>

        <div class="grid grid-cols-3 gap-1 px-2 py-1.5 text-xs sm:text-sm font-bold text-slate-600">
          ${buildReactionPickerHtml(kind, key, myReaction || (liked ? 'like' : ''))}
          <button type="button" data-action="comment-toggle" data-key="${safeKey}" aria-expanded="${isCmtOpen ? 'true' : 'false'}" aria-label="Mở khung bình luận" class="flex items-center justify-center gap-1.5 rounded-xl py-2 transition hover:bg-slate-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${isCmtOpen ? 'text-blue-600' : 'text-slate-600'}">
            <svg class="h-4 w-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg><span>Bình luận</span>
          </button>
          <button type="button" data-action="share" data-kind="${escSocial(kind)}" data-key="${safeKey}" aria-label="Chia sẻ bài viết" class="flex items-center justify-center gap-1.5 rounded-xl py-2 transition hover:bg-slate-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 text-slate-600">
            <svg class="h-4 w-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/></svg><span>Chia sẻ</span>
          </button>
        </div>

        ${actionsExtra ? `<div class="border-t border-slate-100 bg-slate-50/70 rounded-b-3xl px-4 py-2 flex flex-wrap items-center justify-end gap-2">${actionsExtra}</div>` : ''}

        <div data-cmt-box="${safeKey}" class="${isCmtOpen ? '' : 'hidden '}border-t border-slate-200/80 bg-slate-50/80 rounded-b-3xl px-4 py-3 space-y-2.5">
          <div class="max-h-56 overflow-y-auto space-y-2">${cmtListHtml}</div>
          ${cmtComposerHtml}
        </div>
      </article>
    `;
  }

  function safeHref(raw) {
    const s = String(raw || '').trim();
    if (!s || /^(javascript|data|vbscript|file):/i.test(s)) return '#';
    if (/^(https?:\/\/|\/?(docs|assets)\/)/i.test(s)) return s;
    return '#';
  }

  function openPostReaderByKind(kind, key) {
    if (kind === 'article') {
      const id = key.replace(/^art:/, '');
      const art = ARTICLES.find(x => x.id === id);
      if (!art) return;
      updatePostStat(key, cur => ({ ...cur, views: (cur.views || 0) + 1 }));
      renderArticlesPage();
      const safeArtUrl = safeHref(art.sourceUrl);
      const srcLinkHtml = (art.sourceUrl && safeArtUrl !== '#') ? `<div class="pt-3 border-t border-pink-100"><a href="${escSocial(safeArtUrl)}" target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-1.5 rounded-xl bg-pink-600 px-4 py-2 text-xs font-extrabold text-white shadow hover:bg-pink-700">🔗 Đọc bài gốc trên Báo Quân đội nhân dân ↗</a></div>` : '';
      openReaderModal({
        badge: `${art.icon} ${art.badge}`,
        title: art.title,
        meta: `✍️ ${art.author} • 📅 ${art.date} • ⏱️ ${art.readTime}`,
        bodyHtml: art.paragraphs.map(p => p.startsWith('<h4') ? p : `<p>${p}</p>`).join('') + srcLinkHtml,
        readerContext: { kind: 'post', key, sharePayload: { title: art.title, summary: art.summary, url: art.sourceUrl || '' } }
      });
    } else if (kind === 'material') {
      const id = key.replace(/^mat:/, '');
      const mat = PROPAGANDA_MATERIALS.find(x => x.id === id);
      if (!mat) return;
      updatePostStat(key, cur => ({ ...cur, views: (cur.views || 0) + 1 }));
      renderArticlesPage();
      openReaderModal({
        badge: `${mat.icon} ${mat.typeLabel} · ${mat.badge}`,
        title: mat.title,
        meta: `✍️ ${mat.author} • 📅 ${mat.date} • 📄 ${mat.readTime}`,
        bodyHtml: `<p class="font-semibold text-slate-800">${mat.summary}</p><ul class="list-disc pl-5 space-y-2 rounded-2xl bg-indigo-50/50 p-4 border border-indigo-100">${mat.points.map(p => `<li>${p}</li>`).join('')}</ul>`,
        readerContext: { kind: 'post', key, sharePayload: { title: mat.title, summary: mat.summary } }
      });
    } else if (kind === 'video') {
      const id = key.replace(/^vid:/, '');
      const vid = SOCIAL_VIDEOS.find(x => x.id === id);
      if (!vid) return;
      updatePostStat(key, cur => ({ ...cur, views: (cur.views || 0) + 1 }));
      renderArticlesPage();
      const playerHtml = `<div class="overflow-hidden rounded-2xl border border-slate-200 shadow-sm">${buildSocialVideoPlayerHtml(vid)}</div>`;
      const hlHtml = (vid.highlights && vid.highlights.length)
        ? `<div class="rounded-2xl bg-indigo-50/60 border border-indigo-100 p-4 space-y-2"><div class="text-xs font-extrabold uppercase tracking-wide text-indigo-700">📌 Nội dung trọng tâm trong video</div><ul class="list-disc pl-5 space-y-1.5 text-sm text-slate-700">${vid.highlights.map(h => `<li>${escSocial(h)}</li>`).join('')}</ul></div>`
        : '';
      const safeVidUrl = safeHref(vid.driveUrl);
      const driveBtn = (vid.driveUrl && safeVidUrl !== '#')
        ? `<div class="pt-3 border-t border-pink-100"><a href="${escSocial(safeVidUrl)}" target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-extrabold text-white shadow hover:bg-blue-700">☁️ Mở video gốc trên Google Drive ↗</a></div>`
        : '';
      openReaderModal({
        badge: `${vid.icon} VIDEO TUYÊN TRUYỀN · ${vid.badge}`,
        title: vid.title,
        meta: `🎬 ${vid.author} • 📅 ${vid.date}`,
        bodyHtml: `${playerHtml}<p class="font-semibold text-slate-800">${escSocial(vid.summary)}</p>${hlHtml}${driveBtn}`,
        readerContext: { kind: 'post', key, sharePayload: { title: vid.title, summary: vid.summary, url: vid.driveUrl || '' } }
      });
    } else if (kind === 'creation') {
      const list = loadUserCreations();
      const item = list.find(x => x.id === key);
      if (!item) return;
      item.views = (item.views || 0) + 1;
      saveUserCreations(list);
      const mediaHtml = item.imageDataUrl
        ? `<img src="${escSocial(item.imageDataUrl)}" alt="Minh họa sáng tạo" class="mt-3 max-h-80 mx-auto rounded-2xl border border-pink-100" />`
        : (item.posterPreset && item.posterPreset !== 'none' ? `<div class="mt-3">${getPosterSvg(item.posterPreset)}</div>` : '');
      openReaderModal({
        badge: `✨ ${item.format} · ${CAT_LABELS[item.cat] || 'Sáng tạo'}`,
        title: item.title,
        meta: `✍️ ${item.author} • 📅 ${item.date} • 🌐 Công khai`,
        bodyHtml: `<div class="rounded-2xl bg-amber-50/60 border border-amber-200 p-5 text-sm leading-relaxed text-slate-800">${escSocial(item.body)}</div>${mediaHtml}`,
        readerContext: { kind: 'creation', key: item.id, sharePayload: { title: item.title, summary: item.body } }
      });
      renderArticlesPage();
    }
  }

  function addCommentToPost(kind, key, text) {
    const clean = String(text || '').trim().slice(0, 200);
    if (!clean) return 'Vui lòng nhập nội dung bình luận.';
    const piiErr = detectPersonalInfo(clean);
    if (piiErr) return piiErr;

    const who = getCurrentCommentIdentity();
    const commentObj = { author: who.author, avatar: who.avatar, text: clean, ts: Date.now(), time: 'Vừa xong' };
    if (kind === 'creation') {
      const list = loadUserCreations();
      const item = list.find(x => x.id === key);
      if (!item) return null;
      if (!Array.isArray(item.comments)) item.comments = [];
      item.comments.push(commentObj);
      saveUserCreations(list);
    } else {
      updatePostStat(key, cur => ({ ...cur, comments: [...(cur.comments || []), commentObj] }));
    }
    openCommentBoxes.add(key);
    if (typeof window.renderRealUserStats === 'function') window.renderRealUserStats();
    return null;
  }

  function bindGridDelegation(grid) {
    if (gridDelegationBound || !grid) return;
    gridDelegationBound = true;

    grid.addEventListener('click', (e) => {
      const btn = e.target.closest('button[data-action]');
      if (!btn) return;
      const action = btn.dataset.action;
      const kind = btn.dataset.kind;
      const key = btn.dataset.key;

      if (action === 'toggle-more') {
        if (expandedPosts.has(key)) expandedPosts.delete(key);
        else expandedPosts.add(key);
        renderArticlesPage();
        return;
      }
      if (action === 'comment-toggle') {
        if (openCommentBoxes.has(key)) openCommentBoxes.delete(key);
        else openCommentBoxes.add(key);
        renderArticlesPage();
        return;
      }
      if (action === 'read') {
        openPostReaderByKind(kind, key);
        return;
      }
      if (action === 'react') {
        const rid = btn.dataset.reaction || 'like';
        const res = applyReactionToPost(kind, key, rid);
        if (res && res.myReaction) spawnReactionBurst(btn, res.myReaction);
        grid.querySelectorAll('.social-react-wrap.is-open').forEach(w => w.classList.remove('is-open'));
        if (activeReaderContext && activeReaderContext.key === key) syncReaderActions();
        renderArticlesPage();
        return;
      }
      if (action === 'like') {
        if (btn.dataset.longPressHandled === '1') {
          btn.dataset.longPressHandled = '';
          return;
        }
        const res = applyReactionToPost(kind, key, '__toggle__');
        if (res && res.myReaction) spawnReactionBurst(btn, res.myReaction);
        if (activeReaderContext && activeReaderContext.key === key) syncReaderActions();
        renderArticlesPage();
        return;
      }
      if (action === 'share') {
        if (kind === 'article') {
          const art = ARTICLES.find(x => x.id === key.replace(/^art:/, ''));
          if (!art) return;
          updatePostStat(key, cur => ({ ...cur, shares: (cur.shares || 0) + 1 }));
          shareSocialContent({ title: art.title, summary: art.summary, url: art.sourceUrl || '' });
        } else if (kind === 'material') {
          const mat = PROPAGANDA_MATERIALS.find(x => x.id === key.replace(/^mat:/, ''));
          if (!mat) return;
          updatePostStat(key, cur => ({ ...cur, shares: (cur.shares || 0) + 1 }));
          shareSocialContent({ title: mat.title, summary: mat.summary });
        } else if (kind === 'video') {
          const vid = SOCIAL_VIDEOS.find(x => x.id === key.replace(/^vid:/, ''));
          if (!vid) return;
          updatePostStat(key, cur => ({ ...cur, shares: (cur.shares || 0) + 1 }));
          shareSocialContent({ title: vid.title, summary: vid.summary, url: vid.driveUrl || '' });
        } else if (kind === 'creation') {
          const list = loadUserCreations();
          const item = list.find(x => x.id === key);
          if (!item) return;
          item.shares = (item.shares || 0) + 1;
          saveUserCreations(list);
          shareSocialContent({ title: item.title, summary: item.body });
        }
        if (activeReaderContext && activeReaderContext.key === key) syncReaderActions();
        renderArticlesPage();
        return;
      }
      if (action === 'dl-mat') {
        const mat = PROPAGANDA_MATERIALS.find(x => x.id === btn.dataset.mid);
        if (mat) downloadPropagandaMaterial(mat);
        return;
      }
      if (action === 'del-cre') {
        const next = loadUserCreations().filter(x => x.id !== key);
        saveUserCreations(next);
        openCommentBoxes.delete(key);
        expandedPosts.delete(key);
        renderArticlesPage();
        return;
      }
      if (action === 'quick-cmt') {
        const err = addCommentToPost(kind, key, btn.dataset.text || '');
        if (err && typeof window.showToast === 'function') window.showToast(err, true);
        renderArticlesPage();
      }
    });

    // Mobile touch long-press to open 6-reaction tray + tap outside to close
    let lpTimer = null;
    grid.addEventListener('touchstart', (e) => {
      const likeBtn = e.target.closest('button[data-action="like"]');
      if (!likeBtn) return;
      const wrap = likeBtn.closest('.social-react-wrap');
      if (!wrap) return;
      lpTimer = setTimeout(() => {
        grid.querySelectorAll('.social-react-wrap.is-open').forEach(w => { if (w !== wrap) w.classList.remove('is-open'); });
        wrap.classList.add('is-open');
        likeBtn.dataset.longPressHandled = '1';
      }, 320);
    }, { passive: true });
    grid.addEventListener('touchend', () => { if (lpTimer) { clearTimeout(lpTimer); lpTimer = null; } }, { passive: true });
    grid.addEventListener('touchmove', () => { if (lpTimer) { clearTimeout(lpTimer); lpTimer = null; } }, { passive: true });
    document.addEventListener('click', (e) => {
      if (!e.target.closest('.social-react-wrap')) {
        document.querySelectorAll('.social-react-wrap.is-open').forEach(w => w.classList.remove('is-open'));
      }
    });

    grid.addEventListener('submit', (e) => {
      const form = e.target.closest('form[data-cmt-form]');
      if (!form) return;
      e.preventDefault();
      const key = form.dataset.cmtForm;
      const kind = form.dataset.kind;
      const inp = form.querySelector('input[name="comment"]');
      const errBox = grid.querySelector(`[data-cmt-err="${CSS.escape(key)}"]`);
      const err = addCommentToPost(kind, key, inp ? inp.value : '');
      if (err) {
        if (errBox) {
          errBox.textContent = '⚠️ ' + err;
          errBox.classList.remove('hidden');
        }
        if (typeof window.showToast === 'function') window.showToast('⚠️ ' + err, true);
        return;
      }
      if (errBox) errBox.classList.add('hidden');
      renderArticlesPage();
    });
  }

  function renderArticlesPage() {
    const grid = document.getElementById('articles-grid');
    const filterEl = document.getElementById('art-topic-filter');
    if (!grid || !filterEl) return;
    bindGridDelegation(grid);

    const cat = filterEl.value;
    const sq = (document.getElementById('social-search')?.value || '').trim().toLowerCase();
    const matchQ = (txt) => !sq || String(txt || '').toLowerCase().includes(sq);
    const creations = loadUserCreations();

    document.querySelectorAll('.social-subtab-btn').forEach(btn => {
      const active = btn.dataset.socialTab === activeSocialTab;
      btn.className = active
        ? 'social-subtab-btn rounded-full px-4 py-1.5 text-xs font-extrabold transition bg-slate-900 text-white shadow-sm'
        : 'social-subtab-btn rounded-full px-4 py-1.5 text-xs font-bold transition bg-slate-100 text-slate-700 hover:bg-pink-50';
    });

    const showVid = activeSocialTab === 'all' || activeSocialTab === 'videos';
    const showArt = activeSocialTab === 'all' || activeSocialTab === 'articles';
    const showMat = activeSocialTab === 'all' || activeSocialTab === 'materials';
    const showCre = activeSocialTab === 'all' || activeSocialTab === 'creations';

    const cards = [];

    if (showVid) {
      SOCIAL_VIDEOS.filter(v => (cat === 'ALL' || v.cat === cat) && matchQ(v.title + ' ' + v.summary + ' ' + (v.highlights || []).join(' '))).forEach(v => {
        const key = 'vid:' + v.id;
        const st = getPostStat(key);
        cards.push(renderPostCard({
          key,
          kind: 'video',
          avatar: v.icon,
          name: v.author,
          place: v.place || 'Thư viện Video · Tỉnh Táo Online',
          date: v.date,
          badge: 'VIDEO',
          badgeClass: 'bg-rose-100 text-rose-700',
          title: v.title,
          text: v.summary,
          inlineMediaHtml: buildSocialVideoPlayerHtml(v),
          likes: st.likes,
          liked: st.liked,
          myReaction: st.myReaction,
          reactions: st.reactions,
          shares: st.shares,
          views: st.views,
          comments: st.comments,
          actionsExtra: `
            <button type="button" data-action="read" data-kind="video" data-key="${escSocial(key)}" aria-label="Xem tóm tắt video ${escSocial(v.title)}" class="rounded-xl bg-rose-50 px-3 py-1.5 text-xs font-extrabold text-rose-700 hover:bg-rose-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500">📌 Tóm tắt & Phát lớn</button>
            <a href="${escSocial(v.driveUrl)}" target="_blank" rel="noopener noreferrer" class="rounded-xl bg-blue-50 px-3 py-1.5 text-xs font-extrabold text-blue-700 hover:bg-blue-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500">☁️ Mở Google Drive ↗</a>
          `
        }));
      });
    }

    if (showArt) {
      ARTICLES.filter(a => (cat === 'ALL' || a.cat === cat) && matchQ(a.title + ' ' + a.summary)).forEach(a => {
        const key = 'art:' + a.id;
        const st = getPostStat(key);
        cards.push(renderPostCard({
          key,
          kind: 'article',
          avatar: a.icon,
          name: a.author,
          place: a.place || 'Tổ Tin học · Tỉnh Táo Online',
          date: a.date,
          badge: 'BÀI VIẾT',
          badgeClass: 'bg-indigo-100 text-indigo-700',
          title: a.title,
          text: a.summary,
          image: a.image || '',
          imageAlt: `Minh họa cho bài viết ${a.title}`,
          likes: st.likes,
          liked: st.liked,
          myReaction: st.myReaction,
          reactions: st.reactions,
          shares: st.shares,
          views: st.views,
          comments: st.comments,
          actionsExtra: ''
        }));
      });
    }

    if (showMat) {
      PROPAGANDA_MATERIALS.filter(m => (cat === 'ALL' || m.cat === cat) && matchQ(m.title + ' ' + m.summary)).forEach(m => {
        const key = 'mat:' + m.id;
        const st = getPostStat(key);
        cards.push(renderPostCard({
          key,
          kind: 'material',
          avatar: m.icon,
          name: m.author,
          place: m.place || 'Tổ Tin học · Tỉnh Táo Online',
          date: m.date,
          badge: 'TÀI LIỆU',
          badgeClass: 'bg-blue-100 text-blue-700',
          title: m.title,
          text: m.summary,
          image: m.image || '',
          imageAlt: `Minh họa tài liệu ${m.title}`,
          likes: st.likes,
          liked: st.liked,
          myReaction: st.myReaction,
          reactions: st.reactions,
          shares: st.shares,
          views: st.views,
          comments: st.comments,
          actionsExtra: `
            <button type="button" data-action="read" data-kind="material" data-key="${escSocial(key)}" aria-label="Xem nội dung tài liệu ${escSocial(m.title)}" class="rounded-xl bg-blue-50 px-3 py-1.5 text-xs font-extrabold text-blue-700 hover:bg-blue-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500">👁️ Xem nội dung</button>
            <button type="button" data-action="dl-mat" data-mid="${escSocial(m.id)}" aria-label="Tải về tài liệu ${escSocial(m.title)}" class="rounded-xl bg-emerald-50 px-3 py-1.5 text-xs font-extrabold text-emerald-700 hover:bg-emerald-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500">⬇️ Tải về</button>
          `
        }));
      });
    }

    if (showCre) {
      creations.filter(c => (cat === 'ALL' || c.cat === cat) && matchQ(c.title + ' ' + c.body)).forEach(c => {
        const inlineMedia = (c.audioDataUrl ? `<div class="px-4 pb-3"><audio controls src="${c.audioDataUrl}" class="w-full"></audio></div>` : '') + ((!c.imageDataUrl && c.posterPreset && c.posterPreset !== 'none') ? getPosterSvg(c.posterPreset) : '');
        cards.push(renderPostCard({
          key: c.id,
          kind: 'creation',
          avatar: '🎨',
          name: c.author,
          place: 'Góc Sáng tạo · Tỉnh Táo Online',
          date: c.date,
          badge: 'SÁNG TẠO CỦA BẠN',
          badgeClass: 'bg-pink-100 text-pink-700',
          title: c.title,
          text: c.body,
          image: c.imageDataUrl || '',
          imageAlt: `Minh họa sáng tạo ${c.title}`,
          inlineMediaHtml: inlineMedia,
          likes: c.likes || 0,
          liked: !!c.liked,
          myReaction: c.myReaction || (c.liked ? 'like' : ''),
          reactions: c.reactions || (c.likes ? { like: c.likes } : {}),
          shares: c.shares || 0,
          views: c.views || 0,
          comments: Array.isArray(c.comments) ? c.comments : [],
          actionsExtra: c.isSeed ? '' : `<button type="button" data-action="del-cre" data-kind="creation" data-key="${escSocial(c.id)}" aria-label="Xóa bài sáng tạo" class="rounded-xl px-3 py-1 text-xs font-bold text-slate-500 hover:bg-rose-50 hover:text-rose-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500">🗑️ Xóa bài của tôi</button>`
        }));
      });
    }

    grid.innerHTML = cards.length
      ? cards.join('')
      : '<div class="rounded-2xl border border-dashed border-pink-200 bg-white p-8 text-center text-xs font-semibold text-slate-500">Chưa có nội dung phù hợp bộ lọc này. Bạn có thể vào mục "Sáng tạo" trên thanh menu để tạo và chia sẻ bài đầu tiên!</div>';
  }
  window.renderArticlesPage = renderArticlesPage;

  // =========================================================================
  // TRANG TẠO LỚP, QUẢN LÝ PHÒNG QR & TRANG TRẢ LỜI CÂU HỎI RIÊNG THEO KHỐI LỚP
  // =========================================================================
  const EXTRA_LEVELS = { tieuhoc: 'Tiểu học', thcs: 'THCS', thpt: 'THPT', sinhvien: 'Sinh viên · Học viên' };
  const TOPIC_CODE_MAP = {
    'Tổng hợp – tất cả chủ đề': 'all',
    'Chủ đề 01: Mật khẩu & bảo mật': 'password',
    'Chủ đề 02: Lừa đảo trực tuyến': 'scam',
    'Chủ đề 03: Bảo vệ dữ liệu': 'privacy',
    'Chủ đề 04: Ứng xử văn minh': 'netiquette',
    'Chủ đề 05: Bản quyền số': 'copyright',
    'Chủ đề PL: 5 Nút xử lý sự cố': 'pl5'
  };
  const CODE_TO_TOPIC_LABEL = {
    all: 'Tổng hợp – tất cả chủ đề',
    password: 'Chủ đề 01: Mật khẩu & bảo mật',
    scam: 'Chủ đề 02: Lừa đảo trực tuyến',
    privacy: 'Chủ đề 03: Bảo vệ dữ liệu',
    netiquette: 'Chủ đề 04: Ứng xử văn minh',
    copyright: 'Chủ đề 05: Bản quyền số',
    pl5: 'Chủ đề PL: 5 Nút xử lý sự cố'
  };

  const DEFAULT_CLASSES = [];

  let classesList = [];
  let selectedMode = 'teacher';
  let selectedTopicChoice = 'Tổng hợp – tất cả chủ đề';
  let activeRoom = null;
  let roomTimerId = null;

  function genRoomCode() {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let out = '';
    for (let i = 0; i < 6; i++) out += chars[Math.floor(Math.random() * chars.length)];
    return out;
  }

  let activeRoomCompletedStudents = [];
  let activeRoomObj = null;

  function getCustomQrBaseUrl() {
    const inp = document.getElementById('room-custom-base-url');
    const val = (inp && inp.value.trim()) || localStorage.getItem('dca_qr_base_url') || '';
    if (!val) return '';
    try {
      const u = new URL(val);
      if (u.protocol === 'http:' || u.protocol === 'https:') {
        return u.origin + u.pathname;
      }
    } catch (_) {}
    return '';
  }

  function getRoomJoinUrl(clsObj) {
    if (!clsObj) return '';
    const tCode = TOPIC_CODE_MAP[clsObj.topic_choice] || 'all';
    const customBase = getCustomQrBaseUrl();
    const isHttp = window.location.protocol === 'http:' || window.location.protocol === 'https:';
    const base = customBase || (isHttp ? `${window.location.origin}${window.location.pathname}` : '');
    if (!base) return '';
    const sep = base.includes('?') ? '&' : '?';
    return `${base}${sep}room=${encodeURIComponent(clsObj.invite_code)}&lvl=${encodeURIComponent(clsObj.school_level || 'thcs')}&q=${encodeURIComponent(clsObj.question_count || 10)}&t=${encodeURIComponent(tCode)}&cls=${encodeURIComponent(clsObj.class_name || '')}`;
  }

  function updateQrStatusWarning(joinUrl, qrRendered) {
    const warnEl = document.getElementById('qr-status-warning');
    if (!warnEl) return;
    const msgs = [];
    if (!qrRendered) {
      msgs.push('Chưa tải được thư viện tạo mã QR (có thể do mất mạng hoặc bị chặn CDN). Vui lòng dùng mã phòng hoặc nút Sao chép link.');
    }
    if (!joinUrl) {
      msgs.push('Bạn đang mở file nội bộ / bản xem trước nên chưa có địa chỉ web công khai cho điện thoại quét. Hãy nhập địa chỉ server (VD: http://192.168.1.10:3000/) vào ô bên dưới rồi bấm Cập nhật QR.');
    } else if (/^https?:\/\/(localhost|127\.0\.0\.1|\d+\.\d+\.\d+\.\d+)(:\d+)?/i.test(joinUrl) && /localhost|127\.0\.0\.1/i.test(joinUrl)) {
      msgs.push('Đường dẫn hiện là localhost — điện thoại học sinh KHÔNG thể mở localhost. Hãy nhập địa chỉ IP mạng LAN của máy giáo viên (VD: http://192.168.1.10:3000/) hoặc tên miền thật.');
    }
    if (msgs.length) {
      warnEl.textContent = '⚠️ ' + msgs.join(' ');
      warnEl.classList.remove('hidden');
    } else {
      warnEl.classList.add('hidden');
    }
  }

  function drawRealQR(canvasId, textToEncode) {
    const c = document.getElementById(canvasId);
    if (!c) return false;
    const ctx = c.getContext('2d');
    const size = c.width;
    ctx.imageSmoothingEnabled = false;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, size, size);

    if (textToEncode && typeof window.qrcode === 'function') {
      try {
        const qr = window.qrcode(0, 'M');
        qr.addData(textToEncode);
        qr.make();
        const count = qr.getModuleCount();
        const quiet = 4; // Chuẩn vùng trắng yên tĩnh để camera điện thoại quét nhạy
        const total = count + quiet * 2;
        const cell = Math.max(1, Math.floor(size / total));
        const offset = Math.floor((size - cell * count) / 2);
        ctx.fillStyle = '#000000';
        for (let r = 0; r < count; r++) {
          for (let col = 0; col < count; col++) {
            if (qr.isDark(r, col)) {
              ctx.fillRect(offset + col * cell, offset + r * cell, cell, cell);
            }
          }
        }
        updateQrStatusWarning(textToEncode, true);
        return true;
      } catch (err) {}
    }

    // Không vẽ ma trận giả! Hiển thị thông báo trung thực để tránh quét lỗi.
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 2;
    ctx.strokeRect(4, 4, size - 8, size - 8);
    ctx.fillStyle = '#475569';
    ctx.textAlign = 'center';
    ctx.font = 'bold 12px sans-serif';
    ctx.fillText(textToEncode ? 'Không tải được QR' : 'Cần địa chỉ web thật', size / 2, size / 2 - 8);
    ctx.fillStyle = '#64748b';
    ctx.font = '10px sans-serif';
    ctx.fillText('Hãy nhập mã phòng / copy link', size / 2, size / 2 + 12);
    updateQrStatusWarning(textToEncode, false);
    return false;
  }

  function getRoomResultsMap() {
    try { return JSON.parse(localStorage.getItem('dca_room_results_v1') || '{}'); } catch (e) { return {}; }
  }

  function persistClasses() {
    try { localStorage.setItem('dca_classes_v1', JSON.stringify(classesList)); } catch (e) {}
  }

  function sanitizeRoomNickForServer(rawNick, officialCode) {
    const clean = String(rawNick || officialCode || 'HS-01')
      .replace(/[·•()]/g, ' ')
      .replace(/[^\p{L}\p{N} _-]/gu, '')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 20)
      .trim();
    if (clean.length >= 2) return clean;
    const fallback = String(officialCode || 'HS-01').replace(/[^\p{L}\p{N} _-]/gu, '').slice(0, 20);
    return fallback.length >= 2 ? fallback : 'HS-01';
  }

  function generateQrRandomAlias(maxLen) {
    const nouns = ['Mèo', 'Cáo', 'Rồng', 'Thỏ', 'Sóc', 'Cú', 'Gấu', 'Hạc', 'Sói', 'Nai', 'Koi', 'Nhím', 'Sao', 'Mây', 'Sóng', 'Chip'];
    const adjs = ['Xanh', 'Vui', 'Nhanh', 'Giỏi', 'Sáng', 'Tinh', 'Bền', 'Mát', 'Sắc', 'Ngọc', 'Vàng', 'Lam', 'Số', 'Chuẩn'];
    const limit = Math.max(6, Number(maxLen) || 12);
    for (let i = 0; i < 20; i++) {
      const a = nouns[Math.floor(Math.random() * nouns.length)];
      const b = adjs[Math.floor(Math.random() * adjs.length)];
      const candidate = `${a}${b}`;
      if (candidate.length <= limit) return candidate;
    }
    return nouns[Math.floor(Math.random() * nouns.length)] + Math.floor(10 + Math.random() * 89);
  }

  async function syncRoomResultToServer(tRow, entry, inviteCode) {
    const validTopics = ['password', 'scam', 'privacy', 'netiquette', 'copyright'];
    const mergedTopicStats = {};
    Object.entries(entry.topicStats || {}).forEach(([rawSlug, st], idx) => {
      if (!st || (Number(st.t) || 0) <= 0) return;
      const slug = validTopics.includes(rawSlug) ? rawSlug : validTopics[idx % validTopics.length];
      if (!mergedTopicStats[slug]) mergedTopicStats[slug] = { c: 0, t: 0 };
      mergedTopicStats[slug].c += Number(st.c) || 0;
      mergedTopicStats[slug].t += Number(st.t) || 0;
    });

    const topicsPayload = Object.entries(mergedTopicStats)
      .filter(([slug, st]) => validTopics.includes(slug) && (st?.t || 0) > 0)
      .map(([slug, st]) => {
        const totalQ = Math.max(1, Number(st.t) || 1);
        const correctQ = Math.min(totalQ, Math.max(0, Number(st.c) || 0));
        return {
          topic_slug: slug,
          score: Math.round((correctQ / totalQ) * 65),
          correct_count: correctQ,
          total_questions: totalQ
        };
      });

    // Ưu tiên 1 yêu cầu nguyên tử duy nhất (POST /api/classroom/submit) kèm invite_code / token xác thực
    try {
      const headers = { 'Content-Type': 'application/json' };
      try {
        const tk = sessionStorage.getItem('dca_student_token') || localStorage.getItem('dca_student_token') || sessionStorage.getItem('dca_teacher_token') || '';
        if (tk) headers.Authorization = `Bearer ${tk}`;
      } catch (_) {}
      const batchResp = await fetch('/api/classroom/submit', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          invite_code: String(inviteCode || '').trim().toUpperCase(),
          student_code: String(entry.student_code || tRow.student_code || '').trim().toUpperCase(),
          nickname: tRow.nickname,
          school_level: tRow.school_level,
          class_name: tRow.class_name,
          avatar: tRow.avatar || 'stu-01',
          topics: topicsPayload,
          total_correct: Number(entry.correct || 0),
          total_questions: Number(entry.total || 20),
          xp: Number(entry.xp || 0),
          play_time: Math.max(1, Number(entry.playTimeSec) || 60)
        })
      });
      if (batchResp.ok) return { ok: true, count: topicsPayload.length || 5 };
    } catch (_) {}

    // Dự phòng nếu máy chủ chạy bản cũ chưa có /api/classroom/submit
    try {
      const loginResp = await fetch('/api/students/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nickname: tRow.nickname,
          school_level: tRow.school_level,
          class_name: tRow.class_name,
          avatar: tRow.avatar || 'stu-01'
        })
      });
      if (!loginResp.ok) return { ok: false, count: 0 };
      const loginData = await loginResp.json().catch(() => null);
      const token = loginData && loginData.token;
      if (!token) return { ok: false, count: 0 };

      let savedCount = 0;
      await Promise.all(topicsPayload.map(async (tp) => {
        const r = await fetch('/api/progress', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
          body: JSON.stringify({ ...tp, completed: 1, play_time: Math.max(1, Number(entry.playTimeSec) || 60) })
        }).catch(() => null);
        if (r && r.ok) savedCount++;
      }));
      return { ok: savedCount > 0, count: savedCount };
    } catch (_) {
      return { ok: false, count: 0 };
    }
  }

  function saveRoomResult(inviteCode, entry, roomObj) {
    const map = getRoomResultsMap();
    if (!Array.isArray(map[inviteCode])) map[inviteCode] = [];
    const idx = map[inviteCode].findIndex(x => String(x.nickname || '').toLowerCase() === String(entry.nickname || '').toLowerCase());
    if (idx >= 0) map[inviteCode][idx] = entry;
    else map[inviteCode].push(entry);
    try { localStorage.setItem('dca_room_results_v1', JSON.stringify(map)); } catch (e) {}

    // Chuẩn hóa bản ghi kết quả theo thang 65 điểm/chủ đề (325 điểm/5 chủ đề) của Cổng Giáo viên
    const scores = {};
    const arcadeDetails = {};
    const nowIso = entry.finishedAt || new Date().toISOString();
    Object.entries(entry.topicStats || {}).forEach(([slug, st]) => {
      const totalQ = Math.max(1, Number(st?.t) || 1);
      const correctQ = Math.min(totalQ, Math.max(0, Number(st?.c) || 0));
      const sc = Math.round((correctQ / totalQ) * 65);
      scores[slug] = sc;
      arcadeDetails[slug] = {
        bestScore: sc,
        correct: correctQ,
        total: totalQ,
        completed: true,
        updatedAt: nowIso
      };
    });

    const clsName = String(roomObj?.class_name || inviteCode).trim().toUpperCase();
    const lvl = roomObj?.school_level === 'sinhvien' ? 'thpt' : (['tieuhoc', 'thcs', 'thpt'].includes(roomObj?.school_level) ? roomObj.school_level : 'thcs');
    const safeNick = sanitizeRoomNickForServer(entry.nickname, entry.student_code);
    const totalArcade = Object.values(scores).reduce((s, v) => s + Number(v || 0), 0);

    const tRow = {
      nickname: safeNick,
      student_code: entry.student_code || '',
      school_level: lvl,
      class_name: clsName,
      avatar: entry.avatar || 'stu-01',
      xp: entry.xp || 0,
      coins: Math.round((entry.xp || 0) / 2),
      badges: ['Công dân số'],
      scores,
      arcade_details: arcadeDetails,
      arcade_total: totalArcade,
      updated_at: nowIso,
      last_played: nowIso
    };

    // 1) Đồng bộ vào state.teacherResults (in-memory)
    if (typeof state !== 'undefined' && Array.isArray(state.teacherResults)) {
      const tIdx = state.teacherResults.findIndex(r => String(r.nickname || '').toLowerCase() === safeNick.toLowerCase() && String(r.class_name || '').toUpperCase() === clsName);
      if (tIdx >= 0) state.teacherResults[tIdx] = tRow;
      else state.teacherResults.unshift(tRow);
    }

    // 2) Lưu vào dca_offline_results_v1 để Trang Giáo viên (cùng thiết bị / offline) đọc được ngay
    try {
      const off = JSON.parse(localStorage.getItem('dca_offline_results_v1') || '[]');
      const arr = Array.isArray(off) ? off : [];
      const oIdx = arr.findIndex(r => String(r.nickname || '').toLowerCase() === safeNick.toLowerCase() && String(r.class_name || '').toUpperCase() === clsName);
      if (oIdx >= 0) arr[oIdx] = tRow;
      else arr.unshift(tRow);
      localStorage.setItem('dca_offline_results_v1', JSON.stringify(arr));
    } catch (_) {}

    // 3) Đẩy nguyên tử lên MySQL để Giáo viên ở máy khác xem được ngay không bao giờ bị 0/5!
    const updateSyncBadge = (stateStr, text) => {
      const el = document.getElementById('clq-sync-status');
      if (!el) return;
      if (stateStr === 'ok') {
        el.className = 'inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-[11px] font-bold text-emerald-800';
      } else if (stateStr === 'warn') {
        el.className = 'inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-[11px] font-bold text-amber-800';
      } else {
        el.className = 'inline-flex items-center gap-1.5 rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-[11px] font-bold text-blue-800';
      }
      el.textContent = text;
    };

    syncRoomResultToServer(tRow, entry, inviteCode).then((res) => {
      if (res && res.ok) {
        updateSyncBadge('ok', `Đã đồng bộ kết quả (${res.count}/5 chủ đề) về trang Giáo viên`);
        if (typeof window.renderTeacherPortal === 'function') {
          try { window.renderTeacherPortal(); } catch (_) {}
        }
      } else {
        updateSyncBadge('warn', 'Đã lưu kết quả trên thiết bị (sẽ tự đồng bộ khi có máy chủ)');
      }
    });
  }

  function showCreateView() {
    if (roomTimerId) { clearInterval(roomTimerId); roomTimerId = null; }
    document.getElementById('classroom-live-quiz')?.classList.add('hidden');
    document.getElementById('classroom-manage-view').classList.add('hidden');
    document.getElementById('classroom-create-view').classList.remove('hidden');
  }

  function openRoomManager(clsObj) {
    if (!clsObj) return;
    if (roomTimerId) { clearInterval(roomTimerId); roomTimerId = null; }
    activeRoom = clsObj;
    if (typeof activeRoom.is_open !== 'boolean') activeRoom.is_open = true;

    document.getElementById('classroom-live-quiz')?.classList.add('hidden');
    document.getElementById('classroom-create-view').classList.add('hidden');
    document.getElementById('classroom-manage-view').classList.remove('hidden');

    const lvlLabel = EXTRA_LEVELS[clsObj.school_level] || clsObj.school_level;
    const size = clsObj.student_count || 40;

    // Gộp kết quả thi trong phòng (ưu tiên dữ liệu thi trực tiếp trong phòng)
    const roomEntries = getRoomResultsMap()[clsObj.invite_code] || [];
    const legacyStudents = (state.teacherResults || [])
      .filter(r => (r.class_name || '').toUpperCase() === (clsObj.class_name || '').toUpperCase() && !roomEntries.some(e => e.nickname === r.nickname))
      .map(r => ({ nickname: r.nickname, avatar: r.avatar || '🦊', xp: r.xp || 0, correct: Math.round((r.xp || 0) / 10), total: clsObj.question_count || 10, pct: Math.min(100, Math.round(((r.xp || 0) / ((clsObj.question_count || 10) * 10)) * 100)), topicStats: {} }));

    const allRoomStudents = [...roomEntries, ...legacyStudents].sort((a, b) => (b.xp || 0) - (a.xp || 0));
    const joined = allRoomStudents.length;
    const finished = allRoomStudents.filter(r => (r.total || 0) > 0).length;
    const avgPct = joined ? Math.round(allRoomStudents.reduce((s, r) => s + (r.pct || 0), 0) / joined) : 0;

    document.getElementById('mgr-header-title').textContent = `Lớp ${clsObj.class_name}`;
    document.getElementById('mgr-step1-sub').textContent = clsObj.school_name || 'Trường học';
    document.getElementById('mgr-step2-sub').textContent = `${joined}/${size} em • mã ${clsObj.invite_code}`;
    document.getElementById('mgr-step3-sub').textContent = `${finished} em xong – chờ cả lớp chơi`;

    const joinUrl = getRoomJoinUrl(clsObj);
    document.getElementById('room-code-badge').textContent = clsObj.invite_code;
    document.getElementById('room-join-url').textContent = joinUrl.replace(/^https?:\/\//, '');
    document.getElementById('room-title').textContent = `Lớp ${clsObj.class_name}`;
    document.getElementById('room-meta-info').textContent = `${clsObj.teacher_alias} • ${clsObj.school_name || 'Trường học'} • ${lvlLabel} • sĩ số ${size} • ${clsObj.question_count || 10} câu`;
    document.getElementById('room-topic-info').textContent = `Chủ đề: ${clsObj.topic_choice || 'Tổng hợp – tất cả chủ đề'} • Thời lượng ${clsObj.duration_mins || 35} phút`;

    document.getElementById('stat-joined').textContent = joined;
    document.getElementById('stat-finished').textContent = finished;
    document.getElementById('stat-avg').textContent = `${avgPct}%`;
    const waitEl = document.getElementById('waiting-room-title');
    const playBtn = document.getElementById('btn-room-play-minigame');
    if (activeRoom.is_started) {
      waitEl.textContent = `🟢 Đang diễn ra • ${joined}/${size} em đã nộp bài (Học sinh quét QR hoặc nhập mã để thi)`;
      if (playBtn) playBtn.textContent = '🔄 Làm mới Bảng xếp hạng';
    } else {
      waitEl.textContent = `⏳ Phòng chờ • ${joined}/${size} em đã vào`;
      if (playBtn) playBtn.textContent = '▶ Bắt đầu Minigame';
    }

    const pill = document.getElementById('room-status-pill');
    if (activeRoom.is_open) {
      pill.className = 'rounded-xl bg-emerald-50 border border-emerald-200 px-3.5 py-2 text-xs font-extrabold text-emerald-700';
      pill.textContent = '🟢 Đang mở';
    } else {
      pill.className = 'rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2 text-xs font-extrabold text-rose-700';
      pill.textContent = '🔴 Đã đóng';
    }

    drawRealQR('room-qr-canvas', joinUrl);
    const u478Host = document.getElementById('room-qr-u478-host');
    if (u478Host && typeof window.renderLucian478Qr === 'function') {
      window.renderLucian478Qr(u478Host, joinUrl, { copyText: 'Sao chép link vào lớp', copiedText: 'Đã sao chép' });
    }
    const recMsg = document.getElementById('lesson-recorded-msg');
    const step4Btn = document.getElementById('btn-step4-record');
    if (clsObj.recorded_at) {
      recMsg.textContent = `✅ Đã ghi nhận tiết học Lớp ${clsObj.class_name} (${clsObj.school_name}) • Mã phòng ${clsObj.invite_code} lúc ${clsObj.recorded_at}.`;
      recMsg.classList.remove('hidden');
      if (step4Btn) step4Btn.textContent = '✅ Đã ghi nhận';
    } else {
      recMsg.classList.add('hidden');
      if (step4Btn) step4Btn.textContent = 'Ghi nhận ngay ›';
    }

    document.getElementById('mgr-rank-count').textContent = joined;
    document.getElementById('mgr-class-ranking').innerHTML = joined
      ? allRoomStudents.map((r, i) => `<div class="flex justify-between rounded-xl bg-pink-50/60 px-3 py-1.5 font-bold"><span>#${i + 1} ${escH(r.avatar || '🦊')} ${escH(r.nickname)}</span><span class="text-pink-700">${r.correct}/${r.total} câu (${r.xp || 0} XP)</span></div>`).join('')
      : '<div class="text-slate-400 italic">Chưa có học sinh nào hoàn thành bài trong phòng này.</div>';

    // Tính thống kê chủ đề cần củng cố theo dữ liệu thực tế trong phòng
    const topicAgg = {};
    roomEntries.forEach(e => {
      Object.entries(e.topicStats || {}).forEach(([slug, st]) => {
        if (!topicAgg[slug]) topicAgg[slug] = { c: 0, t: 0 };
        topicAgg[slug].c += st.c || 0;
        topicAgg[slug].t += st.t || 0;
      });
    });

    document.getElementById('mgr-weak-topics').innerHTML = state.topics.map(t => {
      const agg = topicAgg[t.slug];
      if (!agg || !agg.t) {
        return `<div class="flex justify-between rounded-xl bg-purple-50/50 px-3 py-1.5"><span>${t.icon} ${t.land_name}</span><span class="font-bold text-purple-700">Chưa có dữ liệu</span></div>`;
      }
      const p = Math.round((agg.c / agg.t) * 100);
      const badgeCls = p < 70 ? 'text-rose-700' : 'text-emerald-700';
      return `<div class="flex justify-between rounded-xl bg-purple-50/50 px-3 py-1.5"><span>${t.icon} ${t.land_name}</span><span class="font-bold ${badgeCls}">${p}% đúng (${agg.c}/${agg.t})</span></div>`;
    }).join('');

    activeRoomObj = clsObj;
    activeRoomCompletedStudents = allRoomStudents.slice();
    const savedBase = localStorage.getItem('dca_qr_base_url') || '';
    const baseInp = document.getElementById('room-custom-base-url');
    if (baseInp && !baseInp.value && savedBase) baseInp.value = savedBase;

    const quickRoomEl = document.getElementById('cert-quick-students');
    if (quickRoomEl) {
      if (activeRoomCompletedStudents.length) {
        quickRoomEl.innerHTML = activeRoomCompletedStudents.map(r => `
          <button type="button" data-nick="${escH(r.nickname)}" data-cls="${escH(clsObj.class_name)}" data-lvl="${clsObj.school_level}" data-xp="${r.xp || 0}" class="q-stu-btn rounded-full border border-emerald-300 bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-emerald-800 hover:bg-emerald-100">
            ✅ ${escH(r.avatar || '🦊')} ${escH(r.nickname)} (${r.correct}/${r.total} câu · ${r.xp || 0} XP)
          </button>
        `).join('');
        quickRoomEl.querySelectorAll('.q-stu-btn').forEach(b => {
          b.addEventListener('click', () => {
            document.getElementById('cert-student-input').value = b.dataset.nick;
            document.getElementById('cert-class-input').value = `Lớp ${b.dataset.cls} (${EXTRA_LEVELS[b.dataset.lvl] || b.dataset.lvl})`;
            updateCertificatePreview(b.dataset.xp);
          });
        });
      } else {
        quickRoomEl.innerHTML = '<span class="text-[11px] italic text-slate-400">Chưa có học sinh nào hoàn thành phòng học này.</span>';
      }
    }

    document.getElementById('cert-class-input').value = `Lớp ${clsObj.class_name} (${lvlLabel})`;
    document.getElementById('cert-preview-signer').textContent = clsObj.teacher_alias;
    if (activeRoomCompletedStudents.length) {
      document.getElementById('cert-student-input').value = activeRoomCompletedStudents[0].nickname;
      updateCertificatePreview(activeRoomCompletedStudents[0].xp);
    } else {
      document.getElementById('cert-student-input').value = '';
      updateCertificatePreview();
    }
  }

  // =========================================================================
  // LUCIAN UX/UI #478 — ANIMATED QR CARD (ROUNDED PURPLE EYES + SCAN BEAM)
  // =========================================================================
  window.renderLucian478Qr = function renderLucian478Qr(containerEl, url, opts) {
    if (!containerEl) return null;
    const cleanUrl = String(url || '').trim() || window.location.origin;
    const copyLabel = (opts && opts.copyText) || 'Sao chép link';
    const copiedLabel = (opts && opts.copiedText) || 'Đã sao chép';

    containerEl.innerHTML = `
      <div class="ux u478" data-url="${escH(cleanUrl)}">
        <section class="u478-c">
          <div class="u478-q">
            <span class="u478-br" aria-hidden="true"><i></i><i></i><i></i><i></i></span>
            <span class="u478-sc" aria-hidden="true"><i></i></span>
          </div>
          <p class="u478-u" title="${escH(cleanUrl)}">${escH(cleanUrl.replace(/^https?:\/\//, ''))}</p>
          <button type="button" class="u478-cp">
            <span>
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10 14a4.2 4.2 0 0 0 6 0l3-3a4.2 4.2 0 0 0-6-6l-1 1"/><path d="M14 10a4.2 4.2 0 0 0-6 0l-3 3a4.2 4.2 0 0 0 6 6l1-1"/></svg>
              ${escH(copyLabel)}
            </span>
            <span aria-hidden="true">
              <svg class="ck" viewBox="0 0 24 24"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>
              ${escH(copiedLabel)}
            </span>
          </button>
        </section>
        <p class="u478-live" role="status"></p>
      </div>`;

    const root = containerEl.querySelector('.u478');
    const box = root.querySelector('.u478-q');
    const cp = root.querySelector('.u478-cp');
    const live = root.querySelector('.u478-live');

    let svgMarkup = '';
    if (typeof window.qrcode === 'function') {
      try {
        const q = window.qrcode(0, 'M');
        q.addData(cleanUrl);
        q.make();
        const n = q.getModuleCount();
        const pad = 3;
        const W = n + pad * 2;
        const inFinder = (x, y) => (x < 7 && y < 7) || (x >= n - 7 && y < 7) || (x < 7 && y >= n - 7);
        let d = '';
        for (let y = 0; y < n; y++) {
          for (let x = 0; x < n; x++) {
            if (q.isDark(y, x) && !inFinder(x, y)) {
              d += `M${(x + pad + 0.06).toFixed(2)} ${(y + pad + 0.06).toFixed(2)}h.88v.88h-.88z`;
            }
          }
        }
        let eyes = '';
        [[0, 0], [n - 7, 0], [0, n - 7]].forEach(([cx, cy]) => {
          const X = cx + pad;
          const Y = cy + pad;
          eyes += `<rect class="f" x="${X + 0.5}" y="${Y + 0.5}" width="6" height="6" rx="1.7" stroke-width="1"/>`
            + `<rect class="e" x="${X + 2}" y="${Y + 2}" width="3" height="3" rx=".9"/>`;
        });
        const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        svg.setAttribute('viewBox', `0 0 ${W} ${W}`);
        svg.setAttribute('role', 'img');
        svg.setAttribute('aria-label', `Mã QR vào lớp: ${cleanUrl}`);
        svg.setAttribute('shape-rendering', 'geometricPrecision');
        svg.innerHTML = `<path class="m" d="${d}"/>${eyes}`;
        box.insertBefore(svg, box.firstChild);
        svgMarkup = new XMLSerializer().serializeToString(svg);
      } catch (_) {}
    }

    let t1 = 0;
    cp.addEventListener('click', () => {
      try {
        if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(cleanUrl).catch(() => {});
      } catch (_) {}
      cp.classList.remove('is-ok');
      void cp.offsetWidth;
      cp.classList.add('is-ok');
      live.textContent = copiedLabel;
      if (typeof showToast === 'function') showToast('Đã sao chép đường link vào lớp!');
      clearTimeout(t1);
      t1 = setTimeout(() => {
        if (root.isConnected) {
          cp.classList.remove('is-ok');
          live.textContent = '';
        }
      }, 2200);
    });

    requestAnimationFrame(() => root.classList.add('is-in'));
    return { root, svgMarkup, url: cleanUrl };
  };

  // =========================================================================
  // TRANG TRẢ LỜI CÂU HỎI RIÊNG CHO TỪNG KHỐI LỚP TRONG PHÒNG HỌC
  // =========================================================================
  function buildClassroomQuestions(roomObj) {
    // Nếu giáo viên đã đẩy bộ câu hỏi riêng cho lớp từ file CSV / Excel / Word -> ưu tiên dùng ngay bộ câu hỏi đó!
    if (Array.isArray(roomObj.custom_questions) && roomObj.custom_questions.length > 0) {
      return roomObj.custom_questions.map((q, idx) => ({
        id: q.id || `cls_q_${idx + 1}`,
        topic_slug: q.topic_slug || 'password',
        school_level: roomObj.school_level || 'thcs',
        difficulty: q.difficulty || 'Hiểu',
        question_text: q.question_text || '',
        option_a: q.option_a || '',
        option_b: q.option_b || '',
        option_c: q.option_c || '',
        option_d: q.option_d || '',
        correct_index: (q.correct_index === undefined || q.correct_index === null) ? null : Number(q.correct_index),
        explanation: q.explanation || 'Đáp án đúng theo bộ câu hỏi giáo viên cung cấp.',
        hint: q.hint || ''
      })).filter(q => q.question_text && q.option_a && q.option_b);
    }

    const rawLvl = roomObj.school_level || 'thcs';
    const targetLvl = rawLvl === 'sinhvien' ? 'thpt' : rawLvl;
    const tCode = TOPIC_CODE_MAP[roomObj.topic_choice] || 'all';
    // Mặc định đủ 20 câu hỏi phủ đều 5 chủ đề (4 câu/chủ đề) khi quét mã QR vào lớp
    const count = Number(roomObj.question_count) || 20;

    const sourceQuestions = (state.questions && state.questions.length)
      ? state.questions
      : (typeof FALLBACK_QUESTIONS !== 'undefined' ? FALLBACK_QUESTIONS : []);
    const basePool = sourceQuestions.filter(q => q.school_level === targetLvl);
    const mapPool = (typeof MAP_UNIQUE_QUESTIONS !== 'undefined' ? MAP_UNIQUE_QUESTIONS : []).map(q => ({ ...q, school_level: targetLvl }));

    const FIVE_TOPICS = ['password', 'scam', 'privacy', 'netiquette', 'copyright'];
    const seen = new Set();
    const unique = [];

    if (tCode === 'all') {
      // Lấy cân bằng đủ cả 5 chủ đề (mỗi chủ đề 4 câu khi tổng 20 câu)
      const perTopic = Math.max(1, Math.ceil(count / FIVE_TOPICS.length));
      const combinedAll = [...basePool, ...mapPool, ...sourceQuestions];
      FIVE_TOPICS.forEach(slug => {
        let taken = 0;
        for (const q of combinedAll) {
          if (q.topic_slug !== slug) continue;
          const k = q.id || q.question_text;
          if (seen.has(k)) continue;
          seen.add(k);
          unique.push(q);
          taken++;
          if (taken >= perTopic || unique.length >= count) break;
        }
      });
      // Bù thêm nếu chưa đủ count
      for (const q of combinedAll) {
        if (unique.length >= count) break;
        const k = q.id || q.question_text;
        if (!seen.has(k)) {
          seen.add(k);
          unique.push(q);
        }
      }
      return unique.slice(0, count);
    }

    let pool = [];
    if (tCode === 'pl5') {
      pool = [
        ...basePool.filter(q => q.topic_slug === 'netiquette' || q.topic_slug === 'scam'),
        ...mapPool.filter(q => q.topic_slug === 'netiquette' || q.topic_slug === 'scam'),
        ...sourceQuestions.filter(q => q.school_level !== targetLvl && (q.topic_slug === 'netiquette' || q.topic_slug === 'scam'))
      ];
    } else {
      pool = [
        ...basePool.filter(q => q.topic_slug === tCode),
        ...mapPool.filter(q => q.topic_slug === tCode),
        ...sourceQuestions.filter(q => q.school_level !== targetLvl && q.topic_slug === tCode)
      ];
    }

    for (const q of pool) {
      const k = q.id || q.question_text;
      if (!seen.has(k)) {
        seen.add(k);
        unique.push(q);
      }
      if (unique.length >= count) break;
    }
    return unique;
  }

  function startClassroomLiveQuiz(roomObj, isStudentMode = false) {
    if (!roomObj) return;
    if (roomObj.is_open === false) {
      showToast('Phòng học này hiện đang tạm đóng!', true);
      return;
    }
    activeRoom = roomObj;
    if (roomTimerId) { clearInterval(roomTimerId); roomTimerId = null; }

    document.getElementById('classroom-create-view').classList.add('hidden');
    document.getElementById('classroom-manage-view').classList.add('hidden');
    const quizEl = document.getElementById('classroom-live-quiz');
    quizEl.classList.remove('hidden');

    const lvlLabel = EXTRA_LEVELS[roomObj.school_level] || roomObj.school_level;
    const allQs = buildClassroomQuestions(roomObj);
    let officialCodes = Array.isArray(roomObj.student_codes)
      ? roomObj.student_codes.map(c => String(c || '').trim().toUpperCase()).filter(Boolean)
      : [];
    const existingRoomEntries = getRoomResultsMap()[roomObj.invite_code] || [];
    const submittedCodeSet = new Set(existingRoomEntries.map(r => String(r.student_code || '').toUpperCase()).filter(Boolean));

    const loggedNick = (state.student?.nickname && state.student.nickname !== 'AnhHungSo') ? state.student.nickname : '';
    const loggedCode = String(state.student?.student_code || '').trim().toUpperCase();
    let selectedOfficialCode = officialCodes.includes(loggedCode) && !submittedCodeSet.has(loggedCode)
      ? loggedCode
      : (officialCodes.find(c => !submittedCodeSet.has(c)) || officialCodes[0] || '');
    let studentNick = selectedOfficialCode
      ? (loggedNick && !loggedNick.toUpperCase().includes(selectedOfficialCode) ? `${selectedOfficialCode} ${loggedNick}`.slice(0, 20).trim() : selectedOfficialCode)
      : (loggedNick || 'HS-01');
    const studentAvatar = state.student?.avatar || 'stu-01';

    let idx = 0;
    let correctCount = 0;
    let totalXp = 0;
    let combo = 0;
    let secondsLeft = (Number(roomObj.duration_mins) || 35) * 60;
    const topicStats = {};

    function formatTime(sec) {
      const m = Math.floor(sec / 60);
      const s = sec % 60;
      return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
    }

    async function syncRoomCodesFromServer() {
      if (location.protocol === 'file:' || !roomObj.invite_code) return false;
      try {
        const resp = await fetch(`/api/classes/join/${encodeURIComponent(roomObj.invite_code)}`);
        if (!resp.ok) return false;
        const data = await resp.json();
        if (Array.isArray(data.student_codes) && data.student_codes.length > 0) {
          officialCodes = data.student_codes.map(c => String(c || '').trim().toUpperCase()).filter(Boolean);
          roomObj.student_codes = officialCodes;
        }
        if (Array.isArray(data.used_student_codes)) {
          data.used_student_codes.forEach(c => {
            const up = String(c || '').trim().toUpperCase();
            if (up) submittedCodeSet.add(up);
          });
        }
        selectedOfficialCode = (officialCodes.includes(loggedCode) && !submittedCodeSet.has(loggedCode))
          ? loggedCode
          : (officialCodes.find(c => !submittedCodeSet.has(c)) || officialCodes[0] || '');
        return true;
      } catch (_) {
        return false;
      }
    }

    function renderLobbyGate(isSyncingCodes = false) {
      const hasOfficialCodes = officialCodes.length > 0;
      const unusedCodes = officialCodes.filter(c => !submittedCodeSet.has(c));
      const allCodesUsed = hasOfficialCodes && unusedCodes.length === 0;
      if (hasOfficialCodes && (!selectedOfficialCode || (submittedCodeSet.has(selectedOfficialCode) && !allCodesUsed))) {
        selectedOfficialCode = unusedCodes[0] || officialCodes[0] || '';
      }
      quizEl.innerHTML = `
        <div class="glass-card mx-auto max-w-2xl rounded-3xl p-6 sm:p-8 space-y-5">
          <div class="flex flex-wrap items-center justify-between gap-2 border-b border-pink-100 pb-3">
            <button type="button" id="clq-exit-lobby" class="rounded-xl bg-pink-50 px-3 py-1.5 text-xs font-extrabold text-pink-700 hover:bg-pink-100">← Quay lại</button>
            <span class="rounded-full bg-indigo-100 px-3 py-1 text-xs font-extrabold text-indigo-800">Mã phòng: ${escH(roomObj.invite_code)}</span>
          </div>

          <div class="text-center space-y-2">
            <div class="inline-flex h-14 w-14 items-center justify-center rounded-2xl brand-gradient text-white shadow">
              <svg class="w-7 h-7" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21.42 10.922a1 1 0 0 0-.019-1.838L12.83 5.18a2 2 0 0 0-1.66 0L2.6 9.08a1 1 0 0 0 0 1.832l8.57 3.908a2 2 0 0 0 1.66 0z"/><path d="M22 10v6"/><path d="M6 12.5V16a6 3 0 0 0 12 0v-3.5"/></svg>
            </div>
            <h2 class="text-2xl font-extrabold text-slate-900">Phòng Học Lớp ${escH(roomObj.class_name)} (${escH(lvlLabel)})</h2>
            <p class="text-xs text-slate-600">${escH(roomObj.school_name || 'Trường học')} • GV: <strong>${escH(roomObj.teacher_alias || 'Giáo viên')}</strong> • <strong>${allQs.length} câu hỏi</strong> (5 chủ đề Công dân số)</p>
            <div class="inline-block rounded-full bg-purple-100 px-3.5 py-1 text-xs font-bold text-purple-800">${escH(roomObj.topic_choice || 'Tổng hợp – đủ 5 chủ đề')}</div>
          </div>

          <form id="clq-start-form" class="mx-auto max-w-md space-y-3.5 rounded-2xl border border-indigo-100 bg-indigo-50/40 p-4">
            ${isSyncingCodes ? `
              <div class="rounded-xl border border-indigo-200 bg-white px-4 py-3 text-center text-xs font-bold text-indigo-700">
                Đang tải danh sách mã học sinh của lớp từ máy chủ...
              </div>
            ` : hasOfficialCodes ? `
              <div>
                <div class="flex items-center justify-between gap-2 mb-1">
                  <label for="clq-code-select" class="block text-xs font-extrabold text-slate-800">Chọn Mã học sinh của em (${unusedCodes.length}/${officialCodes.length} mã còn trống):</label>
                  <button type="button" id="clq-refresh-codes" class="text-[11px] font-bold text-blue-600 hover:underline shrink-0">Làm mới</button>
                </div>
                <select id="clq-code-select" class="w-full rounded-xl border border-indigo-200 bg-white px-3.5 py-2.5 text-sm font-extrabold text-indigo-950 outline-none focus:border-indigo-500" required>
                  ${officialCodes.map(c => {
                    const isUsed = submittedCodeSet.has(c);
                    return `<option value="${escH(c)}" ${c === selectedOfficialCode ? 'selected' : ''} ${isUsed && !allCodesUsed ? 'disabled' : ''}>${escH(c)}${isUsed ? ' — Đã được sử dụng' : ''}</option>`;
                  }).join('')}
                </select>
                <p class="mt-1 text-[11px] text-slate-500">
                  ${allCodesUsed
                    ? 'Tất cả mã của lớp đều đã có lượt làm bài (các mã ghi chú "Đã được sử dụng"). Em vẫn có thể chọn lại mã của mình để ôn tập.'
                    : `Danh sách từ ${escH(officialCodes[0])} → ${escH(officialCodes[officialCodes.length - 1])}. Mã nào đã hoàn thành bài làm sẽ tự động ghi chú "Đã được sử dụng".`}
                </p>
              </div>
              <div>
                <label for="clq-nick-input" class="block text-xs font-extrabold text-slate-700 mb-1">Biệt danh hiển thị thêm (tùy chọn — bấm xí ngầu để đặt ngẫu nhiên):</label>
                <div class="flex gap-2">
                  <input id="clq-nick-input" type="text" maxlength="12" value="${escH(loggedNick.slice(0, 12))}" placeholder="VD: MeoCon, RongXanh (có thể để trống)" class="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-semibold outline-none focus:border-indigo-500" />
                  <button type="button" id="clq-nick-random" title="Đặt biệt danh ngẫu nhiên" aria-label="Đặt biệt danh ngẫu nhiên" class="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-indigo-200 bg-indigo-50 text-indigo-700 hover:bg-indigo-100 active:scale-95 transition">
                    <svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="18" height="18" x="3" y="3" rx="3"/><circle cx="8.5" cy="8.5" r="1.1" fill="currentColor"/><circle cx="15.5" cy="8.5" r="1.1" fill="currentColor"/><circle cx="12" cy="12" r="1.1" fill="currentColor"/><circle cx="8.5" cy="15.5" r="1.1" fill="currentColor"/><circle cx="15.5" cy="15.5" r="1.1" fill="currentColor"/></svg>
                  </button>
                </div>
              </div>
            ` : `
              <div>
                <label for="clq-nick-input" class="block text-xs font-extrabold text-slate-800 mb-1">Nhập mã học sinh hoặc bấm xí ngầu để tạo biệt danh ẩn danh:</label>
                <div class="flex gap-2">
                  <input id="clq-nick-input" type="text" maxlength="20" value="${escH(studentNick)}" placeholder="VD: HS-01, MeoCon5A..." class="w-full rounded-xl border border-indigo-200 bg-white px-3.5 py-2.5 text-sm font-bold outline-none focus:border-indigo-500" required />
                  <button type="button" id="clq-nick-random" title="Đặt biệt danh ngẫu nhiên" aria-label="Đặt biệt danh ngẫu nhiên" class="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-indigo-200 bg-indigo-50 text-indigo-700 hover:bg-indigo-100 active:scale-95 transition">
                    <svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="18" height="18" x="3" y="3" rx="3"/><circle cx="8.5" cy="8.5" r="1.1" fill="currentColor"/><circle cx="15.5" cy="8.5" r="1.1" fill="currentColor"/><circle cx="12" cy="12" r="1.1" fill="currentColor"/><circle cx="8.5" cy="15.5" r="1.1" fill="currentColor"/><circle cx="15.5" cy="15.5" r="1.1" fill="currentColor"/></svg>
                  </button>
                </div>
              </div>
            `}
            <p class="text-[11px] text-slate-500">Hệ thống bảo mật ẩn danh — không nhập họ tên thật, SĐT hay địa chỉ cá nhân.</p>
            <button type="submit" id="clq-start-submit" ${isSyncingCodes ? 'disabled' : ''} class="w-full rounded-2xl bg-[#1e3a8a] hover:bg-blue-800 disabled:opacity-60 py-3 text-sm font-extrabold text-white shadow-lg transition">Bắt đầu trả lời ${allQs.length} câu hỏi</button>
          </form>
        </div>
      `;

      document.getElementById('clq-refresh-codes')?.addEventListener('click', async () => {
        renderLobbyGate(true);
        await syncRoomCodesFromServer();
        renderLobbyGate(false);
      });

      document.getElementById('clq-nick-random')?.addEventListener('click', () => {
        const inp = document.getElementById('clq-nick-input');
        if (!inp) return;
        const curCode = document.getElementById('clq-code-select')?.value || selectedOfficialCode || '';
        const maxChars = hasOfficialCodes
          ? Math.max(6, 19 - String(curCode).length)
          : 14;
        inp.value = generateQrRandomAlias(maxChars);
        inp.focus();
      });

      document.getElementById('clq-exit-lobby').addEventListener('click', () => {
        if (isStudentMode) showCreateView();
        else openRoomManager(roomObj);
      });

      document.getElementById('clq-start-form').addEventListener('submit', e => {
        e.preventDefault();
        const codeSel = document.getElementById('clq-code-select');
        const nickVal = (document.getElementById('clq-nick-input')?.value || '').trim();
        if (hasOfficialCodes && codeSel) {
          selectedOfficialCode = String(codeSel.value || '').trim().toUpperCase();
          if (!officialCodes.includes(selectedOfficialCode)) {
            showToast('Mã học sinh không thuộc danh sách lớp này!', true);
            return;
          }
          if (!allCodesUsed && submittedCodeSet.has(selectedOfficialCode)) {
            showToast('Mã học sinh này đã được sử dụng! Em hãy chọn đúng mã còn trống của mình nhé.', true);
            return;
          }
          studentNick = nickVal ? `${selectedOfficialCode} ${nickVal}`.slice(0, 20).trim() : selectedOfficialCode;
        } else {
          studentNick = nickVal || 'HS-01';
        }
        startTimer();
        renderQuestion();
      });
    }

    function startTimer() {
      if (roomTimerId) clearInterval(roomTimerId);
      roomTimerId = setInterval(() => {
        secondsLeft -= 1;
        const el = document.getElementById('clq-timer');
        if (el) el.innerHTML = `${(window.QuestionVisuals?.icons.clock) || ''} <span>${formatTime(Math.max(0, secondsLeft))}</span>`;
        if (secondsLeft <= 0) {
          clearInterval(roomTimerId);
          roomTimerId = null;
          renderSummary();
        }
      }, 1000);
    }

    function renderQuestion() {
      const q = allQs[idx];
      if (!q) { renderSummary(); return; }
      const qv = window.QuestionVisuals;
      const ic = qv ? qv.icons : {};
      const t = (state.topics || []).find(x => x.slug === q.topic_slug) || { title: q.topic_slug };
      const tSvg = (qv && qv.topics[q.topic_slug]) ? qv.topics[q.topic_slug].icon : (ic.shield || '');
      const pct = Math.round(((idx + 1) / allQs.length) * 100);
      const opts = [q.option_a, q.option_b, q.option_c, q.option_d].filter(o => String(o || '').trim().length > 0);
      const visualCard = qv ? qv.renderQuestionVisualCard(q.topic_slug || 'password', q.question_text, '') : '';
      let answered = false;

      quizEl.innerHTML = `
        <div class="glass-card mx-auto max-w-3xl rounded-3xl p-5 sm:p-7 space-y-4">
          <div class="flex flex-wrap items-center justify-between gap-2 border-b border-pink-100 pb-3">
            <button type="button" id="clq-back" class="rounded-xl bg-pink-50 px-3 py-1.5 text-xs font-extrabold text-pink-700 hover:bg-pink-100">← Thoát phòng</button>
            <div class="flex flex-wrap items-center gap-1.5">
              <span class="rounded-full bg-indigo-100 px-3 py-1 text-xs font-extrabold text-indigo-800">Lớp ${escH(roomObj.class_name)} (${lvlLabel})</span>
              <span class="inline-flex items-center gap-1 rounded-full bg-purple-100 px-3 py-1 text-xs font-bold text-purple-800">${tSvg}<span>${escH(t.title)}</span></span>
              <span class="rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-bold text-emerald-800">${escH(q.difficulty || 'Hiểu')}</span>
            </div>
            <div class="flex items-center gap-1.5 sm:gap-2">
              <span id="clq-timer" class="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-1 font-mono text-xs font-extrabold text-amber-800">${ic.clock || ''}<span>${formatTime(secondsLeft)}</span></span>
              <span class="inline-flex items-center gap-1 rounded-full bg-pink-100 px-3 py-1 text-xs font-extrabold text-pink-800">${ic.star || ''}<span>${totalXp} XP</span></span>
              <button type="button" id="clq-fullscreen-btn" onclick="if(typeof window.toggleElementFullscreen==='function') window.toggleElementFullscreen(document.getElementById('classroom-play-view'), this)" class="inline-flex items-center gap-1 rounded-xl border border-blue-200 bg-blue-50 hover:bg-blue-100 px-2.5 py-1 text-[11px] font-extrabold text-blue-800 transition" title="Toàn màn hình">
                <svg class="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 3H5a2 2 0 0 0-2 2v3"/><path d="M21 8V5a2 2 0 0 0-2-2h-3"/><path d="M3 16v3a2 2 0 0 0 2 2h3"/><path d="M16 21h3a2 2 0 0 0 2-2v-3"/></svg>
                <span class="hidden sm:inline">Toàn màn hình</span>
              </button>
            </div>
          </div>

          <div class="flex justify-between text-xs font-semibold text-slate-500">
            <span><strong>${escH(studentNick)}</strong> • Câu ${idx + 1} / ${allQs.length}</span>
            <span class="inline-flex items-center gap-1 font-bold text-pink-600">${combo >= 2 ? `${ic.bolt || ''}<span>Combo x${combo}</span>` : ''}</span>
          </div>
          <div class="h-2.5 w-full overflow-hidden rounded-full bg-pink-100">
            <div class="brand-gradient h-full rounded-full transition-all" style="width: ${pct}%"></div>
          </div>

          ${visualCard}

          <div class="rounded-2xl border border-pink-100 bg-pink-50/50 p-4 sm:p-5">
            <h3 class="text-base font-bold leading-relaxed text-slate-900 sm:text-lg">${escH(qv ? qv.stripKeyboardEmojis(q.question_text) : q.question_text)}</h3>
          </div>

          <div id="clq-options" class="space-y-2.5">
            ${opts.map((opt, i) => `
              <button type="button" data-i="${i}" class="clq-opt option-btn flex w-full min-w-0 items-center gap-3 rounded-2xl border-2 border-slate-200 bg-white p-3.5 text-left text-sm font-medium text-slate-800">
                <span class="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-blue-100 text-xs font-extrabold text-blue-700">${String.fromCharCode(65 + i)}</span>
                <span class="min-w-0 flex-1 break-words">${escH(qv ? qv.stripKeyboardEmojis(opt) : opt)}</span>
              </button>
            `).join('')}
          </div>

          <div id="clq-fb" class="hidden rounded-2xl border p-4 space-y-3">
            <div id="clq-fb-title" class="text-sm font-extrabold"></div>
            <p id="clq-fb-explain" class="text-sm text-slate-700">${escH(q.explanation || '')}</p>
            <div class="flex justify-end">
              <button type="button" id="clq-next" class="brand-gradient rounded-xl px-5 py-2.5 text-xs font-extrabold text-white">${idx + 1 < allQs.length ? 'Câu tiếp theo →' : 'Hoàn thành & Nộp bài'}</button>
            </div>
          </div>
        </div>
      `;

      document.getElementById('clq-back').addEventListener('click', () => {
        if (roomTimerId) { clearInterval(roomTimerId); roomTimerId = null; }
        if (isStudentMode) showCreateView();
        else openRoomManager(roomObj);
      });

      quizEl.querySelectorAll('.clq-opt').forEach(btn => {
        btn.addEventListener('click', async () => {
          if (answered) return;
          answered = true;
          const chosen = Number(btn.dataset.i);
          let resolvedCorrect = (q.correct_index === null || q.correct_index === undefined) ? null : Number(q.correct_index);
          let resolvedExplain = q.explanation || '';

          if (resolvedCorrect === null && roomObj.invite_code) {
            try {
              const gr = await fetch('/api/classes/grade-answer', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  invite_code: roomObj.invite_code,
                  question_id: q.id,
                  chosen_index: chosen
                })
              });
              const gd = await gr.json().catch(() => null);
              if (gr.ok && gd && gd.ok) {
                resolvedCorrect = Number(gd.correct_index);
                if (gd.explanation) resolvedExplain = gd.explanation;
              }
            } catch (_) {}
          }
          if (resolvedCorrect === null) resolvedCorrect = 0;

          const expEl = document.getElementById('clq-fb-explain');
          if (expEl && resolvedExplain) expEl.textContent = resolvedExplain;

          const ok = chosen === resolvedCorrect;

          if (!topicStats[q.topic_slug]) topicStats[q.topic_slug] = { c: 0, t: 0 };
          topicStats[q.topic_slug].t += 1;

          quizEl.querySelectorAll('.clq-opt').forEach((b, i) => {
            b.disabled = true;
            b.classList.remove('bg-white', 'border-slate-200', 'border-pink-100', 'text-slate-800', 'font-medium');
            const badgeEl = b.querySelector('span:first-child');
            if (i === resolvedCorrect) {
              b.classList.add(ok ? 'ans-correct' : 'ans-correct-reveal', 'border-emerald-600', 'bg-emerald-100', 'text-emerald-950', 'font-extrabold');
              if (badgeEl) {
                badgeEl.textContent = '✓';
                badgeEl.className = 'flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-emerald-600 text-xs font-extrabold text-white';
              }
            } else if (i === chosen && !ok) {
              b.classList.add('ans-wrong', 'border-rose-600', 'bg-rose-100', 'text-rose-950', 'font-extrabold');
              if (badgeEl) {
                badgeEl.textContent = '✕';
                badgeEl.className = 'flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-rose-600 text-xs font-extrabold text-white';
              }
            } else {
              b.classList.add('ans-dim');
            }
          });

          const fb = document.getElementById('clq-fb');
          const fbTitle = document.getElementById('clq-fb-title');
          if (ok) {
            if (typeof playTone === 'function') playTone('correct');
            combo += 1;
            const pts = 10 + (combo >= 2 ? 2 : 0);
            totalXp += pts;
            correctCount += 1;
            topicStats[q.topic_slug].c += 1;
            fb.className = 'rounded-2xl border border-emerald-300 bg-emerald-50 p-4 space-y-3';
            fbTitle.className = 'text-sm font-extrabold text-emerald-800';
            fbTitle.textContent = `✅ Chính xác! (+${pts} XP)`;
          } else {
            if (typeof playTone === 'function') playTone('wrong');
            combo = 0;
            fb.className = 'rounded-2xl border border-rose-300 bg-rose-50 p-4 space-y-3';
            fbTitle.className = 'text-sm font-extrabold text-rose-800';
            fbTitle.textContent = '❌ Chưa chính xác! Hãy đọc giải thích bên dưới nhé:';
          }
          fb.classList.remove('hidden');
        });
      });

      document.getElementById('clq-next').addEventListener('click', () => {
        if (idx + 1 < allQs.length) {
          idx += 1;
          renderQuestion();
        } else {
          renderSummary();
        }
      });
    }

    function renderSummary() {
      if (roomTimerId) { clearInterval(roomTimerId); roomTimerId = null; }
      if (typeof confetti === 'function') confetti({ particleCount: 90, spread: 70, origin: { y: 0.6 } });
      const pct = allQs.length ? Math.round((correctCount / allQs.length) * 100) : 0;

      const ev = typeof window.getFiveTierGiayKhen === 'function'
        ? window.getFiveTierGiayKhen(correctCount, allQs.length)
        : (pct >= 90
          ? { tier: 'Xuất sắc', slug: 'xuat-sac', title: 'HIỆP SĨ CÔNG DÂN SỐ XUẤT SẮC', note: 'Xuất sắc làm chủ toàn diện 5 kỹ năng an toàn trên không gian mạng!', primary: '#B45309', accent: '#F59E0B', soft: '#FFFBEB', navy: '#1E3A8A' }
          : pct >= 80
            ? { tier: 'Giỏi', slug: 'gioi', title: 'CHIẾN BINH CÔNG DÂN SỐ GIỎI', note: 'Nắm vững kỹ năng bảo vệ tài khoản, phòng tránh lừa đảo và ứng xử văn minh!', primary: '#047857', accent: '#10B981', soft: '#ECFDF5', navy: '#064E3B' }
            : pct >= 65
              ? { tier: 'Khá', slug: 'kha', title: 'CÔNG DÂN SỐ NĂNG ĐỘNG (KHÁ)', note: 'Nền tảng an toàn số tốt — tiếp tục rèn luyện để đạt mức Giỏi và Xuất sắc!', primary: '#1D4ED8', accent: '#3B82F6', soft: '#EFF6FF', navy: '#1E3A8A' }
              : pct >= 50
                ? { tier: 'Trung bình', slug: 'trung-binh', title: 'NGƯỜI KHÁM PHÁ THẾ GIỚI SỐ', note: 'Đã hoàn thành nhiệm vụ — hãy ôn thêm Cẩm nang 62 trang để nâng cao điểm số!', primary: '#C2410C', accent: '#F97316', soft: '#FFF7ED', navy: '#7C2D12' }
                : { tier: 'Kém', slug: 'kem', title: 'GIẤY KHEN KHUYẾN KHÍCH', note: 'Cảm ơn em đã tham gia rèn luyện! Hãy xem lại giải thích từng câu và thử lại nhé!', primary: '#BE123C', accent: '#F43F5E', soft: '#FFF1F2', navy: '#881337' });

      const certCode = `GK-${new Date().getFullYear()}-${String(Math.abs(`${studentNick}${roomObj.invite_code}`.split('').reduce((a, c) => a + c.charCodeAt(0), 0)) % 9000 + 1000)}`;
      const now = new Date();
      const dateStr = now.toLocaleDateString('vi-VN');

      if (selectedOfficialCode) submittedCodeSet.add(selectedOfficialCode);

      saveRoomResult(roomObj.invite_code, {
        nickname: studentNick,
        student_code: selectedOfficialCode || '',
        avatar: studentAvatar,
        xp: totalXp,
        correct: correctCount,
        total: allQs.length,
        pct,
        rank: ev.tier,
        certCode,
        topicStats,
        finishedAt: now.toISOString()
      }, roomObj);

      quizEl.innerHTML = `
        <div class="glass-card mx-auto max-w-3xl rounded-3xl p-5 sm:p-8 text-center space-y-5">
          <div class="inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 text-xs font-extrabold bg-emerald-50 text-emerald-800 border border-emerald-200">
            <span>Giấy Khen Công Dân Số</span>
            <span>· Xếp loại: ${escH(ev.tier)}</span>
          </div>
          <h2 class="text-xl sm:text-2xl font-extrabold text-slate-900">Hoàn Thành Nhiệm Vụ Lớp ${escH(roomObj.class_name)} (${escH(lvlLabel)})</h2>
          <p class="text-sm text-slate-600">Chúc mừng <strong>${escH(studentNick)}</strong> đã hoàn thành ${allQs.length} câu hỏi trong phòng <strong>${escH(roomObj.invite_code)}</strong>.</p>
          <div>
            <span id="clq-sync-status" class="inline-flex items-center gap-1.5 rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-[11px] font-bold text-blue-800">Đang đồng bộ kết quả về trang Giáo viên...</span>
          </div>

          <div class="grid grid-cols-3 gap-2.5 sm:gap-3 max-w-lg mx-auto">
            <div class="rounded-2xl bg-blue-50 border border-blue-100 p-3">
              <div class="text-[11px] font-bold text-blue-700">Điểm XP</div>
              <div class="text-lg sm:text-xl font-extrabold text-blue-900">${totalXp} XP</div>
            </div>
            <div class="rounded-2xl bg-emerald-50 border border-emerald-100 p-3">
              <div class="text-[11px] font-bold text-emerald-700">Số câu đúng</div>
              <div class="text-lg sm:text-xl font-extrabold text-emerald-700">${correctCount}/${allQs.length}</div>
            </div>
            <div class="rounded-2xl bg-indigo-50 border border-indigo-100 p-3">
              <div class="text-[11px] font-bold text-indigo-700">Tỉ lệ đúng</div>
              <div class="text-lg sm:text-xl font-extrabold text-indigo-800">${pct}%</div>
            </div>
          </div>

          <!-- Giấy khen Công dân số thống nhất 5 mức -->
          <div class="hq-cert-frame text-left">
            <canvas id="clq-student-cert-canvas" width="1400" height="990" class="block w-full h-auto rounded-xl"></canvas>
          </div>

          <div class="flex flex-wrap justify-center gap-2.5">
            <button type="button" id="clq-dl-cert" class="inline-flex items-center gap-1.5 rounded-xl bg-[#1e3a8a] hover:bg-blue-800 px-5 py-2.5 text-xs font-extrabold text-white shadow transition">
              <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/></svg>
              <span>Tải Giấy Khen (PNG)</span>
            </button>
            <button type="button" id="clq-print-cert" class="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 px-4 py-2.5 text-xs font-extrabold text-slate-800 transition">
              <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 6 2 18 2 18 9"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/></svg>
              <span>In Giấy Khen</span>
            </button>
            <button type="button" id="clq-retry" class="rounded-xl border border-indigo-200 bg-indigo-50 px-4 py-2.5 text-xs font-extrabold text-indigo-800 hover:bg-indigo-100">Làm lại bài</button>
            <button type="button" id="clq-done-back" class="rounded-xl border border-slate-200 bg-slate-100 px-4 py-2.5 text-xs font-extrabold text-slate-700 hover:bg-slate-200">← Quay lại trang Lớp học</button>
          </div>

          <div class="rounded-2xl border border-slate-200 bg-white p-4 text-left space-y-1.5">
            <div class="text-xs font-extrabold text-slate-900">Bảng xếp hạng hiện tại của Lớp ${escH(roomObj.class_name)}</div>
            ${(getRoomResultsMap()[roomObj.invite_code] || []).slice().sort((a, b) => (b.xp || 0) - (a.xp || 0)).slice(0, 8).map((r, i) => `
              <div class="flex justify-between rounded-xl px-3 py-1.5 text-xs font-bold ${r.nickname === studentNick ? 'bg-blue-50 text-blue-900 border border-blue-200' : 'bg-slate-50 text-slate-700'}">
                <span>#${i + 1} ${escH(r.nickname)}</span>
                <span>${r.correct}/${r.total} câu · ${r.pct ?? 0}% (${r.xp || 0} XP)</span>
              </div>
            `).join('')}
          </div>
        </div>
      `;

      // Vẽ Giấy Khen Công Dân Số đồng bộ mẫu 5 mức của toàn hệ thống
      const certCanvas = document.getElementById('clq-student-cert-canvas');
      if (certCanvas && typeof window.drawUnifiedGiayKhen === 'function') {
        window.drawUnifiedGiayKhen(certCanvas, {
          nickname: studentNick,
          className: `${roomObj.class_name} (Phòng ${roomObj.invite_code})`,
          levelLabel: lvlLabel,
          correct: correctCount,
          total: allQs.length,
          pct,
          score: totalXp,
          dateStr,
          certCode,
          teacherLine: `Giáo viên phụ trách: ${roomObj.teacher_alias || 'Giáo viên Tin học'}`,
          evalInfo: ev
        });
      }

      document.getElementById('clq-dl-cert')?.addEventListener('click', () => {
        if (!certCanvas) return;
        const a = document.createElement('a');
        a.href = certCanvas.toDataURL('image/png');
        a.download = `giay-khen-cong-dan-so-${String(selectedOfficialCode || studentNick).replace(/[^A-Za-z0-9_-]/g, '_')}.png`;
        a.click();
        showToast('Đã tải Giấy Khen Công Dân Số (PNG) về máy!');
      });

      document.getElementById('clq-print-cert')?.addEventListener('click', () => {
        if (!certCanvas) return;
        const imgUrl = certCanvas.toDataURL('image/png');
        const w = window.open('', '_blank', 'width=960,height=700');
        if (!w) return showToast('Trình duyệt chặn cửa sổ in.', true);
        w.document.write(`<!DOCTYPE html><html lang="vi"><head><meta charset="utf-8"><title>Giấy Khen Công Dân Số - ${escH(studentNick)}</title><style>body{margin:0;display:flex;align-items:center;justify-content:center;min-height:100vh;background:#fff}img{max-width:100%;height:auto}</style></head><body><img src="${imgUrl}" /><script>window.onload=()=>window.print()</script></body></html>`);
        w.document.close();
      });

      document.getElementById('clq-retry').addEventListener('click', () => startClassroomLiveQuiz(roomObj, isStudentMode));
      document.getElementById('clq-done-back').addEventListener('click', () => {
        if (isStudentMode) showCreateView();
        else openRoomManager(roomObj);
      });
    }

    if (officialCodes.length === 0 && location.protocol !== 'file:' && roomObj.invite_code) {
      renderLobbyGate(true);
      syncRoomCodesFromServer().then(() => {
        if (document.getElementById('clq-start-form')) {
          renderLobbyGate(false);
        }
      });
    } else {
      renderLobbyGate(false);
      if (location.protocol !== 'file:' && roomObj.invite_code) {
        const beforeSig = `${officialCodes.join(',')}|${Array.from(submittedCodeSet).sort().join(',')}`;
        syncRoomCodesFromServer().then((ok) => {
          if (!ok || !document.getElementById('clq-start-form')) return;
          const afterSig = `${officialCodes.join(',')}|${Array.from(submittedCodeSet).sort().join(',')}`;
          if (afterSig !== beforeSig) {
            const prevNick = document.getElementById('clq-nick-input')?.value || '';
            renderLobbyGate(false);
            const nextNickInp = document.getElementById('clq-nick-input');
            if (nextNickInp && prevNick) nextNickInp.value = prevNick;
          }
        });
      }
    }
  }
  window.startClassroomLiveQuiz = startClassroomLiveQuiz;

  async function loadClasses() {
    let saved = [];
    try {
      const parsed = JSON.parse(localStorage.getItem('dca_classes_v1') || 'null');
      if (Array.isArray(parsed)) saved = parsed;
    } catch (e) {}
    if (state.useServer) {
      try {
        const srv = await apiFetch('/api/classes');
        classesList = srv.map(c => {
          const local = saved.find(s => (s.invite_code || '').toUpperCase() === (c.invite_code || '').toUpperCase());
          const codes = (Array.isArray(c.student_codes) && c.student_codes.length)
            ? c.student_codes
            : (local && Array.isArray(local.student_codes) ? local.student_codes : []);
          const customQs = (Array.isArray(c.custom_questions) && c.custom_questions.length)
            ? c.custom_questions
            : (local && Array.isArray(local.custom_questions) ? local.custom_questions : []);
          return local
            ? { ...c, is_open: local.is_open !== false, is_started: local.is_started, recorded_at: local.recorded_at, student_codes: codes, custom_questions: customQs }
            : { ...c, student_codes: codes, custom_questions: customQs };
        });
        return;
      } catch (e) {}
    }
    classesList = saved.length ? saved : [...DEFAULT_CLASSES];
    window.__dhClassesCount = classesList.length;
    if (typeof window.renderRealUserStats === "function") window.renderRealUserStats();
  }

  function getEligibleCertStudent(name) {
    const clean = String(name || '').trim().toLowerCase();
    if (!clean) return null;
    return activeRoomCompletedStudents.find(r => String(r.nickname || '').trim().toLowerCase() === clean) || null;
  }

  function updateCertificatePreview(xpOverride) {
    const inpName = document.getElementById('cert-student-input')?.value.trim() || '';
    const inpCls = document.getElementById('cert-class-input')?.value.trim() || '';
    const badge = document.getElementById('cert-title-select')?.value || 'Đại sứ Công dân số';
    const matched = getEligibleCertStudent(inpName);

    const card = document.getElementById('certificate-preview-card');
    const lockBanner = document.getElementById('cert-lock-banner');
    const btnPrint = document.getElementById('btn-print-cert');
    const btnDl = document.getElementById('btn-download-cert');
    const now = new Date();
    const dateEl = document.getElementById('cert-preview-date');
    if (dateEl && !dateEl.textContent.trim()) {
      dateEl.textContent = `Ngày ${now.getDate()} tháng ${now.getMonth() + 1} năm ${now.getFullYear()}`;
    }

    if (!matched) {
      if (card) card.classList.add('opacity-50', 'grayscale', 'pointer-events-none', 'select-none');
      if (lockBanner) {
        lockBanner.classList.remove('hidden');
        lockBanner.innerHTML = inpName
          ? `<span class="text-base leading-none">🔒</span><span><strong>${escH(inpName)}</strong> chưa hoàn thành toàn bộ câu hỏi trong phòng học này nên chưa thể cấp giấy khen.</span>`
          : `<span class="text-base leading-none">🔒</span><span>Chưa đủ điều kiện cấp giấy khen. Giấy khen chỉ được mở khóa sau khi học sinh <strong>tham gia và hoàn thành toàn bộ câu hỏi</strong> trong phòng lớp học này.</span>`;
      }
      if (btnPrint) btnPrint.disabled = true;
      if (btnDl) btnDl.disabled = true;
      document.getElementById('cert-preview-name').textContent = '🔒 Chưa mở khóa';
      document.getElementById('cert-preview-class').textContent = 'Vui lòng chờ học sinh hoàn thành bài học';
      document.getElementById('cert-preview-badge').textContent = `🏅 ${badge}`;
      document.getElementById('cert-preview-code').textContent = 'CHƯA CẤP';
      return false;
    }

    const name = matched.nickname;
    const cls = inpCls || (activeRoomObj ? `Lớp ${activeRoomObj.class_name}` : 'Tỉnh Táo Online');
    const avatar = matched.avatar || '🏅';
    const xp = xpOverride != null ? xpOverride : (matched.xp ?? 0);

    if (card) card.classList.remove('opacity-50', 'grayscale', 'pointer-events-none', 'select-none');
    if (lockBanner) lockBanner.classList.add('hidden');
    if (btnPrint) btnPrint.disabled = false;
    if (btnDl) btnDl.disabled = false;

    document.getElementById('cert-preview-name').textContent = `${avatar} ${name}`;
    document.getElementById('cert-preview-class').textContent = `Học sinh: ${cls} • Hoàn thành ${matched.correct}/${matched.total} câu (${xp} XP)`;
    document.getElementById('cert-preview-badge').textContent = `🏅 ${badge}`;
    document.getElementById('cert-preview-code').textContent = `DH-2026-${String(Math.abs(name.split('').reduce((a, c) => a + c.charCodeAt(0), 0)) % 900 + 100)}`;
    return true;
  }

  function downloadCertificatePng() {
    const inpName = document.getElementById('cert-student-input')?.value.trim() || '';
    const matched = getEligibleCertStudent(inpName);
    if (!matched) {
      showToast('Chưa đủ điều kiện: Học sinh phải hoàn thành xong lớp học mới được tải giấy khen!', 'error');
      return;
    }
    const name = matched.nickname;
    const cls = document.getElementById('cert-class-input').value.trim() || (activeRoomObj ? `Lớp ${activeRoomObj.class_name}` : 'Tỉnh Táo Online');
    const badge = document.getElementById('cert-title-select').value || 'Đại sứ Công dân số';
    const code = document.getElementById('cert-preview-code').textContent;
    const dateStr = document.getElementById('cert-preview-date').textContent;

    const canvas = document.createElement('canvas');
    canvas.width = 1200;
    canvas.height = 850;
    const ctx = canvas.getContext('2d');
    const bg = ctx.createLinearGradient(0, 0, 1200, 850);
    bg.addColorStop(0, '#fffdf7'); bg.addColorStop(0.55, '#fff5f9'); bg.addColorStop(1, '#f5f3ff');
    ctx.fillStyle = bg; ctx.fillRect(0, 0, 1200, 850);
    ctx.strokeStyle = '#d97706'; ctx.lineWidth = 14; ctx.strokeRect(28, 28, 1144, 794);
    ctx.strokeStyle = '#ec4899'; ctx.lineWidth = 4; ctx.strokeRect(48, 48, 1104, 754);

    ctx.textAlign = 'center';
    ctx.fillStyle = '#b45309'; ctx.font = 'bold 24px sans-serif'; ctx.fillText('CHƯƠNG TRÌNH GIÁO DỤC KỸ NĂNG SỐ • TỈNH TÁO ONLINE', 600, 125);
    ctx.fillStyle = '#be185d'; ctx.font = 'bold 58px sans-serif'; ctx.fillText('GIẤY KHEN DANH HIỆU', 600, 205);
    ctx.fillStyle = '#64748b'; ctx.font = '24px sans-serif'; ctx.fillText('Trân trọng trao tặng cho Công dân số tiêu biểu', 600, 265);
    ctx.fillStyle = '#4c1d95'; ctx.font = 'bold 56px sans-serif'; ctx.fillText(name, 600, 350);
    ctx.fillStyle = '#334155'; ctx.font = 'bold 26px sans-serif'; ctx.fillText(`Học sinh: ${cls}`, 600, 405);
    ctx.fillStyle = '#fef3c7'; ctx.fillRect(280, 445, 640, 110);
    ctx.strokeStyle = '#f59e0b'; ctx.lineWidth = 3; ctx.strokeRect(280, 445, 640, 110);
    ctx.fillStyle = '#b45309'; ctx.font = 'bold 20px sans-serif'; ctx.fillText('ĐẠT DANH HIỆU XUẤT SẮC', 600, 485);
    ctx.fillStyle = '#78350f'; ctx.font = 'bold 36px sans-serif'; ctx.fillText(`★ ${badge} ★`, 600, 535);
    ctx.fillStyle = '#475569'; ctx.font = '21px sans-serif';
    ctx.fillText('Đã hoàn thành xuất sắc các nhiệm vụ An toàn thông tin, Chống lừa đảo,', 600, 610);
    ctx.fillText('Bảo vệ dữ liệu cá nhân, Ứng xử văn minh và Bản quyền số.', 600, 642);
    ctx.textAlign = 'left'; ctx.fillStyle = '#be185d'; ctx.font = 'bold 20px sans-serif'; ctx.fillText('MÃ GIẤY KHEN', 100, 725);
    ctx.fillStyle = '#1e293b'; ctx.font = 'bold 22px monospace'; ctx.fillText(code, 100, 758);
    ctx.textAlign = 'right'; ctx.fillStyle = '#475569'; ctx.font = 'italic 21px sans-serif'; ctx.fillText(dateStr, 1100, 725);
    ctx.fillStyle = '#4c1d95'; ctx.font = 'bold 24px sans-serif'; ctx.fillText('Ban Tổ Chức & Giáo Viên', 1100, 760);

    const a = document.createElement('a');
    a.href = canvas.toDataURL('image/png');
    a.download = `giay_khen_${name.replace(/\s+/g, '_')}.png`;
    a.click();
    showToast('Đã tải ảnh Giấy khen danh hiệu (PNG)!');
  }

  function applyClassroomRoleFilter() {
    let role = '';
    try { role = sessionStorage.getItem('dca_active_role') || localStorage.getItem('dca_active_role') || ''; } catch (_) {}
    const isTeacher = role === 'teacher';
    const tcCreate = document.getElementById('classroom-teacher-create');
    const tcList = document.getElementById('classroom-teacher-list');
    const stuGuide = document.getElementById('classroom-student-guide');
    const rightPanel = document.getElementById('classroom-right-panel');

    if (tcCreate) {
      tcCreate.classList.toggle('hidden', !isTeacher);
      tcCreate.style.display = isTeacher ? '' : 'none';
    }
    if (tcList) {
      tcList.classList.toggle('hidden', !isTeacher);
      tcList.style.display = isTeacher ? '' : 'none';
    }
    if (stuGuide) {
      stuGuide.classList.toggle('hidden', isTeacher);
      stuGuide.style.display = isTeacher ? 'none' : '';
    }
    if (rightPanel) {
      if (isTeacher) {
        rightPanel.classList.remove('lg:col-span-12', 'max-w-xl', 'mx-auto', 'w-full');
        rightPanel.classList.add('lg:col-span-5');
      } else {
        rightPanel.classList.remove('lg:col-span-5');
        rightPanel.classList.add('lg:col-span-12', 'max-w-xl', 'mx-auto', 'w-full');
      }
    }
    return isTeacher;
  }
  window.applyClassroomRoleFilter = applyClassroomRoleFilter;

  async function renderClassroomPage() {
    const isTeacher = applyClassroomRoleFilter();
    await loadClasses();
    if (!isTeacher) return;
    const listEl = document.getElementById('classes-list');
    if (listEl) {
      listEl.innerHTML = !classesList.length
        ? '<div class="rounded-2xl border border-dashed border-pink-200 bg-white/70 p-6 text-center text-xs font-semibold text-slate-500">Chưa có lớp học nào được tạo. Thầy/cô hãy điền thông tin bên trái và bấm <strong>Tạo lớp ngay</strong>!</div>'
        : classesList.map((c, idx) => `
        <div class="rounded-2xl border border-pink-100 bg-white p-3.5 flex items-center justify-between gap-2 shadow-sm">
          <div>
            <div class="text-xs font-extrabold text-slate-900">Lớp ${escH(c.class_name)} • ${escH(c.school_name || 'Trường học')} <span class="rounded-full bg-purple-100 px-2 py-0.5 text-[10px] text-purple-800">${EXTRA_LEVELS[c.school_level] || c.school_level}</span></div>
            <div class="mt-0.5 text-[11px] text-slate-500">${escH(c.role_title || 'GV')}: ${escH(c.teacher_alias)} • Sĩ số ${c.student_count || 40} • Mã: <code class="font-bold text-pink-700">${escH(c.invite_code)}</code></div>
          </div>
          <button type="button" data-idx="${idx}" class="use-cls-btn shrink-0 rounded-xl brand-gradient px-3 py-1.5 text-[11px] font-extrabold text-white shadow">Quản lý phòng ›</button>
        </div>
      `).join('');

      listEl.querySelectorAll('.use-cls-btn').forEach(b => {
        b.addEventListener('click', () => {
          const c = classesList[Number(b.dataset.idx)];
          if (c) openRoomManager(c);
        });
      });
    }

    if (!activeRoomObj) {
      activeRoomCompletedStudents = [];
    }
    updateCertificatePreview();
  }
  window.renderClassroomPage = renderClassroomPage;

  window.addEventListener('DOMContentLoaded', async () => {
    document.querySelectorAll('.hb-cat-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        activeHbCat = btn.dataset.cat;
        document.querySelectorAll('.hb-cat-btn').forEach(b => styleHbBtn(b, b === btn));
        renderHandbookPage();
      });
    });

    const hbSearch = document.getElementById('hb-search');
    if (hbSearch) hbSearch.addEventListener('input', e => { hbQuery = e.target.value; hbHighlightPhrase = ''; renderHandbookPage(); });
    const artFilter = document.getElementById('art-topic-filter');
    if (artFilter) artFilter.addEventListener('change', renderArticlesPage);
    const socSearch = document.getElementById('social-search');
    if (socSearch) socSearch.addEventListener('input', renderArticlesPage);
    const arClose = document.getElementById('ar-close');
    if (arClose) arClose.addEventListener('click', () => document.getElementById('article-reader-panel').classList.add('hidden'));

    document.querySelectorAll('.social-subtab-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        activeSocialTab = btn.dataset.socialTab || 'all';
        renderArticlesPage();
      });
    });

    const btnToggleCre = document.getElementById('btn-toggle-creation-form');
    const btnCloseCre = document.getElementById('btn-close-creation-form');
    const creForm = document.getElementById('social-creation-form');
    const fileInput = document.getElementById('sc-image-file');
    const fileNameEl = document.getElementById('sc-image-name');
    let pendingCreationImg = '';

    if (fileInput) {
      fileInput.addEventListener('change', () => {
        const f = fileInput.files && fileInput.files[0];
        if (!f) { pendingCreationImg = ''; if (fileNameEl) fileNameEl.textContent = 'Chưa chọn'; return; }
        if (f.size > 1500000) {
          if (typeof window.showToast === 'function') window.showToast('Vui lòng chọn ảnh nhỏ hơn 1.5MB!', 'warning');
          fileInput.value = '';
          return;
        }
        if (fileNameEl) fileNameEl.textContent = f.name;
        const reader = new FileReader();
        reader.onload = ev => { pendingCreationImg = ev.target?.result || ''; };
        reader.readAsDataURL(f);
      });
    }
    if (btnToggleCre && creForm) {
      btnToggleCre.addEventListener('click', () => {
        creForm.classList.toggle('hidden');
      });
    }
    if (btnCloseCre && creForm) {
      btnCloseCre.addEventListener('click', () => creForm.classList.add('hidden'));
    }
    if (creForm) {
      creForm.addEventListener('submit', e => {
        e.preventDefault();
        const title = document.getElementById('sc-title').value.trim();
        const cat = document.getElementById('sc-cat').value;
        const format = document.getElementById('sc-format').value;
        const alias = document.getElementById('sc-alias').value || 'Một bạn nhỏ ẩn danh';
        const posterPreset = document.getElementById('sc-poster-preset').value || 'none';
        const body = document.getElementById('sc-body').value.trim();
        if (!title || !body) return;
        const list = loadUserCreations();
        list.unshift({
          id: 'cre-' + Date.now(),
          cat,
          format,
          title,
          author: `${alias} · Cộng đồng Tỉnh Táo Online`,
          date: 'Vừa xong',
          likes: 1,
          liked: true,
          isSeed: false,
          posterPreset,
          imageDataUrl: pendingCreationImg || '',
          body
        });
        saveUserCreations(list);
    if (typeof window.renderRealUserStats === "function") window.renderRealUserStats();
        pendingCreationImg = '';
        if (fileNameEl) fileNameEl.textContent = 'Chưa chọn';
        creForm.reset();
        creForm.classList.add('hidden');
        activeSocialTab = 'creations';
        renderArticlesPage();
        if (typeof window.showToast === 'function') window.showToast('Đã chia sẻ ẩn danh lên Mạng xã hội!', 'success');
      });
    }

    document.querySelectorAll('.cc-mode-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        selectedMode = btn.dataset.mode;
        document.querySelectorAll('.cc-mode-btn').forEach(b => {
          b.className = b === btn
            ? 'cc-mode-btn rounded-2xl border-2 border-indigo-600 bg-indigo-50/70 p-3 text-left transition'
            : 'cc-mode-btn rounded-2xl border-2 border-slate-200 bg-white p-3 text-left transition hover:border-pink-300';
        });
        const lbl = document.getElementById('cc-step2-label');
        if (lbl) lbl.textContent = selectedMode === 'teacher' ? 'GIÁO VIÊN' : 'NGƯỜI PHỤ TRÁCH';
      });
    });

    document.querySelectorAll('.cc-topic-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        selectedTopicChoice = btn.dataset.topic;
        document.querySelectorAll('.cc-topic-btn').forEach(b => {
          const isWide = b.classList.contains('sm:col-span-3') ? ' sm:col-span-3' : '';
          b.className = (b === btn
            ? 'cc-topic-btn rounded-xl border-2 border-rose-500 bg-rose-50/70 p-2 text-left text-[11px] font-bold text-slate-800'
            : 'cc-topic-btn rounded-xl border border-slate-200 bg-white p-2 text-left text-[11px] font-semibold text-slate-700') + isWide;
        });
      });
    });

    const ccForm = document.getElementById('create-class-form');
    if (ccForm) {
      ccForm.addEventListener('submit', async e => {
        e.preventDefault();
        const payload = {
          mode: selectedMode,
          school_name: document.getElementById('cc-school').value.trim(),
          school_level: document.getElementById('cc-level').value,
          class_name: document.getElementById('cc-name').value.trim().toUpperCase(),
          student_count: Number(document.getElementById('cc-size').value) || 40,
          teacher_alias: document.getElementById('cc-teacher').value.trim(),
          role_title: document.getElementById('cc-role').value,
          topic_choice: selectedTopicChoice,
          question_count: Number(document.getElementById('cc-qcount').value) || 10,
          duration_mins: Number(document.getElementById('cc-duration').value) || 35
        };
        if (!payload.class_name) return;

        let created = null;
        if (state.useServer) {
          try { created = await apiFetch('/api/classes', { method: 'POST', body: JSON.stringify(payload) }); } catch (err) {}
        }
        if (!created) {
          created = { ...payload, invite_code: genRoomCode(), is_open: true };
          classesList.unshift(created);
          try { localStorage.setItem('dca_classes_v1', JSON.stringify(classesList)); } catch (err) {}
        }
        showToast(`Đã tạo Lớp ${created.class_name} • Mã phòng ${created.invite_code}!`);
        await renderClassroomPage();
        openRoomManager(created);
      });
    }


    // === Quét mã QR vào phòng lớp học (Camera & Tải ảnh) ===
    function extractRoomCodeFromQr(raw) {
      const s = String(raw || '').trim();
      if (!s) return '';
      try {
        if (/^https?:\/\//i.test(s)) {
          const u = new URL(s);
          const rc = u.searchParams.get('room') || u.searchParams.get('code');
          if (rc) return rc.trim().toUpperCase().slice(0, 10);
        }
      } catch (_) {}
      const paramMatch = s.match(/[?&](?:room|code)=([A-Za-z0-9_-]{3,12})/i);
      if (paramMatch) return paramMatch[1].toUpperCase().slice(0, 10);
      return s.replace(/[^A-Za-z0-9]/g, '').toUpperCase().slice(0, 10);
    }

    function setQrStatus(msg, isError) {
      const el = document.getElementById('qr-scan-status');
      if (!el) return;
      if (!msg) { el.classList.add('hidden'); return; }
      el.className = isError
        ? 'u478-status-pop rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-bold text-rose-700'
        : 'u478-status-pop rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-bold text-emerald-800';
      el.textContent = msg;
      el.classList.remove('hidden');
    }

    function applyScannedRoomCode(rawValue) {
      const code = extractRoomCodeFromQr(rawValue);
      if (!code) {
        setQrStatus('⚠️ Không đọc được mã phòng hợp lệ từ mã QR này.', true);
        return false;
      }
      const inp = document.getElementById('join-room-code');
      const form = document.getElementById('join-room-form');
      if (inp) inp.value = code;
      setQrStatus(`✅ Đã quét mã phòng ${code}! Đang vào lớp...`, false);
      if (typeof showToast === 'function') showToast(`📷 Đã nhận mã phòng ${code}!`);
      if (form) {
        if (typeof form.requestSubmit === 'function') form.requestSubmit();
        else form.dispatchEvent(new Event('submit', { cancelable: true, bubbles: true }));
      }
      return true;
    }

    let qrStream = null;
    let qrRaf = 0;

    function stopQrCamera() {
      if (qrRaf) { cancelAnimationFrame(qrRaf); qrRaf = 0; }
      if (qrStream) {
        qrStream.getTracks().forEach(t => t.stop());
        qrStream = null;
      }
      const video = document.getElementById('qr-video');
      if (video) video.srcObject = null;
      const stage = document.getElementById('qr-u478-stage');
      if (stage) stage.classList.remove('is-in', 'is-detected', 'is-err');
      const modal = document.getElementById('qr-scanner-modal');
      if (modal) { modal.classList.add('hidden'); modal.classList.remove('flex'); }
    }

    const btnOpenQr = document.getElementById('btn-open-qr-scanner');
    const btnCloseQr = document.getElementById('btn-close-qr-scanner');
    const qrFileInput = document.getElementById('qr-file-input');

    if (btnCloseQr) btnCloseQr.addEventListener('click', stopQrCamera);
    document.getElementById('qr-scanner-modal')?.addEventListener('click', (e) => {
      if (e.target.id === 'qr-scanner-modal') stopQrCamera();
    });

    if (btnOpenQr) {
      btnOpenQr.addEventListener('click', async () => {
        setQrStatus('', false);
        const modal = document.getElementById('qr-scanner-modal');
        const msgEl = document.getElementById('qr-modal-msg');
        const video = document.getElementById('qr-video');
        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
          setQrStatus('⚠️ Trình duyệt này không hỗ trợ mở camera trực tiếp. Em hãy bấm "Tải ảnh QR" để chọn ảnh mã QR nhé!', true);
          return;
        }
        const stage = document.getElementById('qr-u478-stage');
        if (stage) stage.classList.remove('is-in', 'is-detected', 'is-err');
        if (modal) { modal.classList.remove('hidden'); modal.classList.add('flex'); }
        if (stage) requestAnimationFrame(() => stage.classList.add('is-in'));
        if (msgEl) msgEl.textContent = 'Đang xin quyền mở camera...';
        try {
          qrStream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
          if (video) { video.srcObject = qrStream; await video.play(); }
          if (!('BarcodeDetector' in window)) {
            if (msgEl) msgEl.textContent = 'Trình duyệt chưa hỗ trợ tự nhận diện QR từ camera. Em hãy đóng và bấm "Tải ảnh QR" hoặc nhập mã trực tiếp!';
            return;
          }
          if (msgEl) msgEl.textContent = 'Đưa mã QR của thầy/cô vào giữa khung xanh...';
          const detector = new window.BarcodeDetector({ formats: ['qr_code'] });
          const scanLoop = async () => {
            if (!qrStream || !video) return;
            try {
              const codes = await detector.detect(video);
              if (codes && codes.length && codes[0].rawValue) {
                const rawVal = codes[0].rawValue;
                const parsedCode = extractRoomCodeFromQr(rawVal);
                const stageEl = document.getElementById('qr-u478-stage');
                const okCodeEl = document.getElementById('qr-ok-code');
                if (parsedCode && stageEl) {
                  if (qrRaf) { cancelAnimationFrame(qrRaf); qrRaf = 0; }
                  if (okCodeEl) okCodeEl.textContent = parsedCode;
                  stageEl.classList.remove('is-err');
                  stageEl.classList.add('is-detected');
                  if (msgEl) msgEl.textContent = `✅ Đã nhận mã phòng ${parsedCode}! Đang vào lớp...`;
                  setTimeout(() => {
                    stopQrCamera();
                    applyScannedRoomCode(rawVal);
                  }, 680);
                } else {
                  if (stageEl) {
                    stageEl.classList.remove('is-err');
                    void stageEl.offsetWidth;
                    stageEl.classList.add('is-err');
                  }
                  stopQrCamera();
                  applyScannedRoomCode(rawVal);
                }
                return;
              }
            } catch (_) {}
            qrRaf = requestAnimationFrame(scanLoop);
          };
          qrRaf = requestAnimationFrame(scanLoop);
        } catch (_) {
          stopQrCamera();
          setQrStatus('⚠️ Không thể mở camera (chưa cấp quyền hoặc không có camera). Em hãy bấm "Tải ảnh QR" nhé!', true);
        }
      });
    }

    if (qrFileInput) {
      qrFileInput.addEventListener('change', async () => {
        const file = qrFileInput.files && qrFileInput.files[0];
        qrFileInput.value = '';
        if (!file) return;
        if (!('BarcodeDetector' in window)) {
          setQrStatus('⚠️ Trình duyệt này chưa hỗ trợ đọc mã QR từ ảnh tự động. Em vui lòng nhập mã phòng trực tiếp nhé!', true);
          return;
        }
        try {
          const bitmap = await createImageBitmap(file);
          const detector = new window.BarcodeDetector({ formats: ['qr_code'] });
          const codes = await detector.detect(bitmap);
          if (codes && codes.length && codes[0].rawValue) {
            applyScannedRoomCode(codes[0].rawValue);
          } else {
            setQrStatus('⚠️ Không tìm thấy mã QR rõ nét trong ảnh. Em thử chụp gần hơn hoặc nhập mã phòng trực tiếp nhé!', true);
          }
        } catch (_) {
          setQrStatus('⚠️ Không thể đọc ảnh này. Em thử chọn ảnh khác hoặc nhập mã phòng trực tiếp!', true);
        }
      });
    }

    window.joinClassroomByCode = async function (rawCode) {
      await loadClasses();
      const code = String(rawCode || '').trim().toUpperCase();
      const found = classesList.find(c => (c.invite_code || '').toUpperCase() === code);
      if (!found) {
        showToast(`Không tìm thấy phòng có mã ${code}. Em hãy kiểm tra lại mã phòng nhé!`, true);
        return false;
      }
      const inp = document.getElementById('join-room-code');
      if (inp) inp.value = code;
      startClassroomLiveQuiz(found, true);
      return true;
    };

    const joinForm = document.getElementById('join-room-form');
    if (joinForm) {
      joinForm.addEventListener('submit', async e => {
        e.preventDefault();
        const code = document.getElementById('join-room-code').value.trim().toUpperCase();
        await window.joinClassroomByCode(code);
      });
    }

    const btnBackCreate = document.getElementById('btn-back-create-class');
    if (btnBackCreate) btnBackCreate.addEventListener('click', showCreateView);

    const btnMgrSlide = document.getElementById('btn-mgr-open-slide');
    if (btnMgrSlide) btnMgrSlide.addEventListener('click', () => { switchTab('teacher'); const g = document.querySelector('.tsub-btn[data-tsub="guide"]'); if (g) g.click(); });

    const recordLessonFn = () => {
      if (!activeRoom) return;
      activeRoom.recorded_at = new Date().toLocaleTimeString('vi-VN');
      persistClasses();
      openRoomManager(activeRoom);
      showToast('Đã ghi nhận & lưu tiết học thành công!');
    };
    const btnRec1 = document.getElementById('btn-record-lesson');
    const btnRec2 = document.getElementById('btn-step4-record');
    if (btnRec1) btnRec1.addEventListener('click', recordLessonFn);
    if (btnRec2) btnRec2.addEventListener('click', recordLessonFn);

    const btnProject = document.getElementById('btn-project-qr');
    const modal = document.getElementById('qr-projector-modal');
    if (btnProject && modal) {
      btnProject.addEventListener('click', () => {
        if (!activeRoom) return;
        document.getElementById('proj-code').textContent = activeRoom.invite_code;
        document.getElementById('proj-class-info').textContent = `Lớp ${activeRoom.class_name} • ${activeRoom.school_name}`;
        drawRealQR('proj-qr-canvas', getRoomJoinUrl(activeRoom));
        modal.classList.remove('hidden');
        modal.classList.add('flex');
      });
    }
    const btnCloseProj = document.getElementById('btn-close-projector');
    if (btnCloseProj && modal) {
      btnCloseProj.addEventListener('click', () => { modal.classList.add('hidden'); modal.classList.remove('flex'); });
      modal.addEventListener('click', e => { if (e.target === modal) { modal.classList.add('hidden'); modal.classList.remove('flex'); } });
    }

    const btnCopyLink = document.getElementById('btn-copy-room-link');
    if (btnCopyLink) {
      btnCopyLink.addEventListener('click', () => {
        if (!activeRoom) return;
        const url = getRoomJoinUrl(activeRoom);
        if (!url) {
          showToast('Chưa có địa chỉ web công khai. Hãy nhập URL server vào ô bên cạnh QR!', 'error');
          return;
        }
        if (navigator.clipboard) navigator.clipboard.writeText(url).catch(() => {});
        showToast(`Đã sao chép link vào phòng Lớp ${activeRoom.class_name}!`);
      });
    }

    const btnPrintRoom = document.getElementById('btn-print-room-results');
    if (btnPrintRoom) btnPrintRoom.addEventListener('click', () => window.print());

    const btnToggleRoom = document.getElementById('btn-toggle-room');
    if (btnToggleRoom) {
      btnToggleRoom.addEventListener('click', () => {
        if (!activeRoom) return;
        activeRoom.is_open = !activeRoom.is_open;
        persistClasses();
        openRoomManager(activeRoom);
        showToast(activeRoom.is_open ? 'Đã mở lại phòng học!' : 'Đã tạm đóng phòng học!');
      });
    }

    // Giáo viên bấm Bắt đầu Minigame -> Kích hoạt phòng thi trực tiếp & xem Bảng xếp hạng lớp (không vào làm bài thay học sinh)
    const btnRoomPlay = document.getElementById('btn-room-play-minigame');
    if (btnRoomPlay) {
      btnRoomPlay.addEventListener('click', () => {
        if (!activeRoom) return;
        activeRoom.is_started = true;
        activeRoom.is_open = true;
        persistClasses();
        openRoomManager(activeRoom);
        showToast(`Phòng ${activeRoom.invite_code} đã sẵn sàng! Học sinh quét QR hoặc nhập mã để trả lời câu hỏi.`);
        document.getElementById('mgr-class-ranking')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      });
    }

    // Tự động cập nhật bảng xếp hạng nếu học sinh nộp bài từ tab khác cùng trình duyệt
    window.addEventListener('storage', e => {
      if (e.key === 'dca_room_results_v1' && activeRoom && !document.getElementById('classroom-manage-view')?.classList.contains('hidden')) {
        openRoomManager(activeRoom);
      }
    });

    ['cert-student-input', 'cert-class-input', 'cert-title-select'].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.addEventListener('input', () => updateCertificatePreview());
      if (el) el.addEventListener('change', () => updateCertificatePreview());
    });

    const btnPrint = document.getElementById('btn-print-cert');
    if (btnPrint) btnPrint.addEventListener('click', () => {
      const name = document.getElementById('cert-student-input')?.value.trim() || '';
      if (!getEligibleCertStudent(name)) {
        showToast('Chưa đủ điều kiện: Học sinh phải hoàn thành xong lớp học mới được in giấy khen!', 'error');
        return;
      }
      window.print();
    });

    const btnApplyUrl = document.getElementById('btn-apply-qr-url');
    if (btnApplyUrl) btnApplyUrl.addEventListener('click', () => {
      const val = (document.getElementById('room-custom-base-url')?.value || '').trim();
      if (val) {
        try {
          const u = new URL(val);
          if (u.protocol !== 'http:' && u.protocol !== 'https:') throw new Error('bad');
          localStorage.setItem('dca_qr_base_url', u.origin + u.pathname);
        } catch (_) {
          showToast('Địa chỉ URL không hợp lệ. Ví dụ đúng: http://192.168.1.10:3000/', 'error');
          return;
        }
      } else {
        localStorage.removeItem('dca_qr_base_url');
      }
      if (activeRoomObj) {
        drawRealQR('room-qr-canvas', getRoomJoinUrl(activeRoomObj));
        showToast('Đã cập nhật mã QR theo địa chỉ web mới!');
      }
    });
    const btnDl = document.getElementById('btn-download-cert');
    if (btnDl) btnDl.addEventListener('click', downloadCertificatePng);

    // Nút chuyển chế độ Sáng / Tối (Lucian UX/UI #447) trên thanh trên
    const appThemeBtn = document.getElementById('app-theme-toggle');
    if (appThemeBtn) {
      const applyAppDark = (dark) => {
        document.body.classList.toggle('app-dark', dark);
        document.documentElement.setAttribute('data-theme', dark ? 'dark' : 'light');
        appThemeBtn.setAttribute('aria-checked', String(!!dark));
        try { localStorage.setItem('dca_site_theme_dark', dark ? '1' : '0'); } catch (_) {}
      };
      try { applyAppDark(localStorage.getItem('dca_site_theme_dark') === '1'); } catch (_) {}
      appThemeBtn.addEventListener('click', () => {
        applyAppDark(!document.body.classList.contains('app-dark'));
      });
    }

    // Tự động vào phòng thi nếu học sinh quét mã QR hoặc mở link ?room=...
    const params = new URLSearchParams(window.location.search);
    const roomParam = params.get('room');
    if (roomParam) {
      const codeUpper = roomParam.trim().toUpperCase();
      if (typeof switchTab === 'function') switchTab('classroom');
      const quizEl = document.getElementById('classroom-live-quiz');
      document.getElementById('classroom-create-view')?.classList.add('hidden');
      document.getElementById('classroom-manage-view')?.classList.add('hidden');
      if (quizEl) {
        quizEl.classList.remove('hidden');
        quizEl.innerHTML = `<div class="glass-card mx-auto max-w-lg rounded-3xl p-8 text-center space-y-3"><div class="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-indigo-200 border-t-indigo-600"></div><h3 class="text-base font-extrabold text-slate-900">Đang kết nối Phòng học ${escH(codeUpper)}...</h3><p class="text-xs text-slate-500">Vui lòng đợi giây lát để tải danh sách mã học sinh và bộ câu hỏi.</p></div>`;
      }
      const withTimeout = (promise, ms) => Promise.race([promise, new Promise(res => setTimeout(res, ms))]);
      if (typeof window.ensureInitialDataReady === 'function') {
        await withTimeout(window.ensureInitialDataReady(), 5500);
      }
      await withTimeout(loadClasses(), 5500);
      let targetRoom = classesList.find(c => (c.invite_code || '').toUpperCase() === codeUpper);
      if (!targetRoom) {
        const tCode = params.get('t') || 'all';
        targetRoom = {
          mode: 'teacher',
          school_name: 'Phòng học trực tuyến',
          class_name: params.get('cls') || codeUpper,
          school_level: params.get('lvl') || 'thcs',
          student_count: 40,
          teacher_alias: 'Giáo viên',
          topic_choice: CODE_TO_TOPIC_LABEL[tCode] || 'Tổng hợp – tất cả chủ đề',
          question_count: Number(params.get('q')) || 20,
          duration_mins: 35,
          invite_code: codeUpper,
          is_open: true
        };
      }
      startClassroomLiveQuiz(targetRoom, true);
    }
  });

  // =========================================================================
  // NHẬP CÂU HỎI HÀNG LOẠT TỪ WORD (.DOCX), EXCEL (.XLSX/.XLS) VÀ CSV
  // =========================================================================
  function normalizeCorrectIdx(val, isZeroBased = false) {
    const s = String(val ?? '').trim().toUpperCase();
    if (s === 'A') return 0;
    if (s === 'B') return 1;
    if (s === 'C') return 2;
    if (s === 'D') return 3;
    if (isZeroBased) {
      if (['0', '1', '2', '3'].includes(s)) return Number(s);
    } else {
      if (s === '1') return 0;
      if (s === '2') return 1;
      if (s === '3') return 2;
      if (s === '4') return 3;
      if (s === '0') return 0;
    }
    return 0;
  }

  function normalizeTopic(val, fallback) {
    const s = String(val || '').toLowerCase();
    if (s.includes('mật khẩu') || s.includes('password')) return 'password';
    if (s.includes('lừa đảo') || s.includes('scam')) return 'scam';
    if (s.includes('dữ liệu') || s.includes('privacy')) return 'privacy';
    if (s.includes('ứng xử') || s.includes('netiquette')) return 'netiquette';
    if (s.includes('bản quyền') || s.includes('copyright')) return 'copyright';
    return fallback;
  }

  function normalizeLevel(val, fallback) {
    const s = String(val || '').toLowerCase();
    if (s.includes('tiểu') || s === 'tieuhoc') return 'tieuhoc';
    if (s.includes('thcs') || s.includes('cơ sở')) return 'thcs';
    if (s.includes('thpt') || s.includes('phổ thông')) return 'thpt';
    return fallback;
  }

  function parseRowsToQuestions(rows, defTopic, defLevel, defDiff) {
    const isZeroBased = rows.some((r, idx) => {
      if (!Array.isArray(r) || (idx === 0 && /câu hỏi|question|nội dung/i.test(String(r[0] || '')))) return false;
      return String(r[5] ?? '').trim() === '0';
    });
    const out = [];
    rows.forEach((row, idx) => {
      if (!Array.isArray(row) || row.length < 5) return;
      const first = String(row[0] || '').trim();
      if (!first) return;
      // Bỏ qua dòng tiêu đề
      if (idx === 0 && /câu hỏi|question|nội dung/i.test(first)) return;
      const qText = first;
      const a = String(row[1] || '').trim();
      const b = String(row[2] || '').trim();
      const c = String(row[3] || '').trim();
      const d = String(row[4] || '').trim();
      if (!a || !b) return;
      out.push({
        topic_slug: normalizeTopic(row[7], defTopic),
        school_level: normalizeLevel(row[8], defLevel),
        difficulty: String(row[9] || defDiff).trim() || defDiff,
        question_text: qText,
        option_a: a,
        option_b: b,
        option_c: c || 'Không có',
        option_d: d || 'Không có',
        correct_index: normalizeCorrectIdx(row[5], isZeroBased),
        explanation: String(row[6] || 'Hãy luôn ưu tiên phương án an toàn nhất trên không gian mạng.').trim()
      });
    });
    return out;
  }

  function parsePlainCsv(text) {
    const lines = text.split(/\r?\n/).filter(l => l.trim());
    return lines.map(line => {
      const cells = [];
      let cur = '', inQ = false;
      for (let i = 0; i < line.length; i++) {
        const ch = line[i];
        if (ch === '"') { inQ = !inQ; }
        else if ((ch === ',' || ch === ';') && !inQ) { cells.push(cur.trim()); cur = ''; }
        else { cur += ch; }
      }
      cells.push(cur.trim());
      return cells;
    });
  }

  function parseDocxTextToQuestions(rawText, defTopic, defLevel, defDiff) {
    const lines = rawText.split(/\r?\n/).map(l => l.trim()).filter(Boolean);
    const out = [];
    let cur = null;

    const flush = () => {
      if (cur && cur.question_text && cur.option_a && cur.option_b) {
        out.push({
          topic_slug: defTopic,
          school_level: defLevel,
          difficulty: defDiff,
          question_text: cur.question_text,
          option_a: cur.option_a,
          option_b: cur.option_b,
          option_c: cur.option_c || 'Không có',
          option_d: cur.option_d || 'Không có',
          correct_index: cur.correct_index ?? 0,
          explanation: cur.explanation || 'Hãy luôn ưu tiên phương án an toàn nhất trên không gian mạng.'
        });
      }
    };

    lines.forEach(line => {
      const qMatch = line.match(/^(?:Câu|Bài)\s*\d+\s*[:.)\-]\s*(.+)$/i) || line.match(/^\d+\s*[.)]\s*(.+)$/);
      if (qMatch && !/^[A-D]\s*[.)]/i.test(line)) {
        flush();
        cur = { question_text: qMatch[1].trim(), option_a: '', option_b: '', option_c: '', option_d: '', correct_index: 0, explanation: '' };
        return;
      }
      if (!cur) return;
      const optA = line.match(/^A\s*[.):\-]\s*(.+)$/i);
      const optB = line.match(/^B\s*[.):\-]\s*(.+)$/i);
      const optC = line.match(/^C\s*[.):\-]\s*(.+)$/i);
      const optD = line.match(/^D\s*[.):\-]\s*(.+)$/i);
      const ansM = line.match(/^(?:Đáp án(?:\s*đúng)?|Answer)\s*[:\-]?\s*([A-D0-3])/i);
      const expM = line.match(/^(?:Giải thích|Explanation)\s*[:\-]\s*(.+)$/i);

      if (optA) cur.option_a = optA[1].trim();
      else if (optB) cur.option_b = optB[1].trim();
      else if (optC) cur.option_c = optC[1].trim();
      else if (optD) cur.option_d = optD[1].trim();
      else if (ansM) cur.correct_index = normalizeCorrectIdx(ansM[1]);
      else if (expM) cur.explanation = expM[1].trim();
      else if (!cur.option_a) cur.question_text += ' ' + line;
    });
    flush();
    return out;
  }

  window.addEventListener('DOMContentLoaded', () => {
    const btnTpl = document.getElementById('btn-dl-q-template');
    if (btnTpl) {
      btnTpl.addEventListener('click', () => {
        const csv = '\uFEFF' + [
          'Cau hoi,Phuong an A,Phuong an B,Phuong an C,Phuong an D,Dap an dung,Giai thich',
          '"Mat khau nao an toan nhat?",123456,ngaysinh,RungXanh@2026!,abcdef,C,"Mat khau manh can du chu hoa, thuong, so va ky tu dac biet."'
        ].join('\n');
        const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = 'mau_cau_hoi_digital_hero.csv';
        a.click();
        showToast('Đã tải file mẫu CSV!');
      });
    }

    let pendingImport = [];
    const fileInput = document.getElementById('imp-q-file');
    const prevBox = document.getElementById('imp-preview-box');
    const prevCnt = document.getElementById('imp-preview-count');
    const prevList = document.getElementById('imp-preview-list');
    const btnConfirm = document.getElementById('btn-confirm-import');

    if (fileInput) {
      fileInput.addEventListener('change', async e => {
        const file = e.target.files?.[0];
        if (!file) return;
        const ext = file.name.split('.').pop().toLowerCase();
        const defTopic = document.getElementById('imp-topic').value;
        const defLevel = document.getElementById('imp-level').value;
        const defDiff = document.getElementById('imp-diff').value;
        pendingImport = [];

        try {
          if (ext === 'csv') {
            const text = await file.text();
            if (typeof XLSX !== 'undefined') {
              const wb = XLSX.read(text, { type: 'string' });
              const rows = XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]], { header: 1 });
              pendingImport = parseRowsToQuestions(rows, defTopic, defLevel, defDiff);
            } else {
              pendingImport = parseRowsToQuestions(parsePlainCsv(text), defTopic, defLevel, defDiff);
            }
          } else if (ext === 'xlsx' || ext === 'xls') {
            if (typeof XLSX === 'undefined') {
              showToast('Chưa tải được thư viện đọc Excel (cần kết nối mạng hoặc dùng file CSV).', true);
              return;
            }
            const buf = await file.arrayBuffer();
            const wb = XLSX.read(buf, { type: 'array' });
            const rows = XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]], { header: 1 });
            pendingImport = parseRowsToQuestions(rows, defTopic, defLevel, defDiff);
          } else if (ext === 'docx') {
            if (typeof mammoth === 'undefined') {
              showToast('Chưa tải được thư viện đọc Word .docx (cần kết nối mạng hoặc dùng file CSV).', true);
              return;
            }
            const buf = await file.arrayBuffer();
            const res = await mammoth.extractRawText({ arrayBuffer: buf });
            pendingImport = parseDocxTextToQuestions(res.value || '', defTopic, defLevel, defDiff);
          } else {
            showToast('Định dạng không hỗ trợ. Vui lòng chọn .docx, .xlsx, .xls hoặc .csv!', true);
            return;
          }
        } catch (err) {
          showToast('Lỗi đọc file: ' + err.message, true);
          return;
        }

        if (!pendingImport.length) {
          prevBox.classList.add('hidden');
          showToast('Không tìm thấy câu hỏi hợp lệ trong file. Hãy kiểm tra lại định dạng cột hoặc mẫu Câu 1 / A. B. C. D.!', true);
          return;
        }

        prevCnt.textContent = `✅ Đã đọc ${pendingImport.length} câu hỏi hợp lệ từ "${file.name}"`;
        prevList.innerHTML = pendingImport.slice(0, 6).map((q, i) => `
          <div class="rounded-lg bg-slate-50 px-2.5 py-1.5 border border-slate-100">
            <strong>${i + 1}.</strong> ${escSocial(q.question_text)} <span class="text-emerald-700 font-bold">(Đáp án: ${String.fromCharCode(65 + q.correct_index)})</span>
          </div>
        `).join('') + (pendingImport.length > 6 ? `<div class="text-slate-400 italic">... và ${pendingImport.length - 6} câu hỏi khác</div>` : '');
        prevBox.classList.remove('hidden');
      });
    }

    if (btnConfirm) {
      btnConfirm.addEventListener('click', async () => {
        if (!pendingImport.length) return;
        let customSaved = [];
        try { customSaved = JSON.parse(localStorage.getItem('dca_custom_questions_v1') || '[]'); } catch (e) {}

        for (const q of pendingImport) {
          const item = { ...q };
          if (state.useServer) {
            try {
              const res = await apiFetch('/api/questions', { method: 'POST', body: JSON.stringify(item) });
              item.id = res.id;
            } catch (err) {
              item.id = Date.now() + Math.floor(Math.random() * 10000);
            }
          } else {
            item.id = Date.now() + Math.floor(Math.random() * 10000);
            customSaved.push(item);
          }
          state.questions.push(item);
        }

        if (!state.useServer) {
          try { localStorage.setItem('dca_custom_questions_v1', JSON.stringify(customSaved)); } catch (e) {}
        }

        const cnt = pendingImport.length;
        pendingImport = [];
        prevBox.classList.add('hidden');
        if (fileInput) fileInput.value = '';
        if (typeof renderTeacher === 'function') renderTeacher();
        showToast(`🎉 Đã nhập thành công ${cnt} câu hỏi vào Ngân hàng câu hỏi!`);
      });
    }
  });
})();
