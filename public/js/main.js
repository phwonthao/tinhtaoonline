// tinhtaoonline Frontend Logic
// Kết nối trực tiếp Express + MySQL API (/api/...), tự động fallback sang dữ liệu mẫu nếu mở file tĩnh không qua server.

const LEVEL_LABELS = { tieuhoc: 'Tiểu học', thcs: 'THCS', thpt: 'THPT' };

const FALLBACK_TOPICS = [
  { slug: 'password', title: 'Mật khẩu và bảo mật tài khoản', land_name: 'Pháo Đài Mật Khẩu', icon: '🌲', description: 'Tạo mật khẩu mạnh, quản lý tài khoản an toàn và bật xác thực 2 lớp (2FA).', order_index: 1 },
  { slug: 'scam', title: 'Lừa đảo trực tuyến', land_name: 'Chợ Tin Giả', icon: '🏙️', description: 'Nhận diện tin nhắn giả mạo, link độc hại và chiêu trò lừa đảo qua mạng.', order_index: 2 },
  { slug: 'privacy', title: 'Bảo vệ dữ liệu cá nhân', land_name: 'Kho Lưu Trữ Cá Nhân', icon: '🏰', description: 'Giữ kín thông tin nhạy cảm, kiểm soát quyền riêng tư và quyền truy cập ứng dụng.', order_index: 3 },
  { slug: 'netiquette', title: 'Văn hóa ứng xử trên mạng', land_name: 'Quảng Trường Giao Tiếp', icon: '👑', description: 'Giao tiếp văn minh, kiểm chứng thông tin và phòng chống bắt nạt trực tuyến.', order_index: 4 },
  { slug: 'copyright', title: 'Bản quyền số', land_name: 'Thư Viện Sáng Tạo', icon: '⛰️', description: 'Tôn trọng sở hữu trí tuệ, giấy phép mở và trích dẫn nguồn đúng cách.', order_index: 5 }
];


// Đã xóa toàn bộ dữ liệu câu hỏi vùng bản đồ.

const FALLBACK_QUESTIONS = [
  {
    "id": 1,
    "topic_slug": "password",
    "school_level": "tieuhoc",
    "difficulty": "Biết",
    "visual": "🔑🔒",
    "visual_label": "Chọn mật khẩu mạnh",
    "question_text": "Mật khẩu nào sau đây là an toàn nhất để bảo vệ tài khoản học trực tuyến của em?",
    "option_a": "123456",
    "option_b": "matkhau",
    "option_c": "MeoCon@2025!",
    "option_d": "",
    "correct_index": 2,
    "explanation": "Mật khẩu mạnh nên kết hợp chữ hoa, chữ thường, chữ số và ký tự đặc biệt để người khác khó đoán ra.",
    "hint": "Chọn mật khẩu có cả chữ hoa, chữ thường, số và ký tự đặc biệt."
  },
  {
    "id": 2,
    "topic_slug": "password",
    "school_level": "tieuhoc",
    "difficulty": "Biết",
    "visual": "🤫🔑",
    "visual_label": "Giữ bí mật mật khẩu",
    "question_text": "Em nên chia sẻ mật khẩu tài khoản học tập của mình với ai?",
    "option_a": "Tất cả bạn cùng lớp",
    "option_b": "Bố mẹ hoặc người giám hộ",
    "option_c": "Người quen trên trò chơi trực tuyến",
    "option_d": "",
    "correct_index": 1,
    "explanation": "Mật khẩu cần được giữ bí mật, chỉ chia sẻ với bố mẹ hoặc người giám hộ để được hỗ trợ khi cần.",
    "hint": "Chỉ chia sẻ mật khẩu với người lớn đáng tin cậy trong gia đình."
  },
  {
    "id": 3,
    "topic_slug": "password",
    "school_level": "tieuhoc",
    "difficulty": "Hiểu",
    "visual": "🎂❌",
    "visual_label": "Tránh dùng ngày sinh làm mật khẩu",
    "question_text": "Vì sao em không nên đặt mật khẩu là ngày sinh hoặc tên của chính mình?",
    "option_a": "Vì máy tính không cho phép nhập chữ cái",
    "option_b": "Vì mật khẩu đó quá dài nên khó nhớ",
    "option_c": "Vì người khác dễ dàng đoán ra và đăng nhập trái phép",
    "option_d": "",
    "correct_index": 2,
    "explanation": "Tên và ngày sinh là thông tin dễ tìm thấy, nếu dùng làm mật khẩu thì người xấu có thể đoán trúng rất nhanh.",
    "hint": "Hãy nghĩ xem thông tin nào người khác dễ đoán nhất."
  },
  {
    "id": 4,
    "topic_slug": "password",
    "school_level": "tieuhoc",
    "difficulty": "Vận dụng",
    "visual": "💻🚪",
    "visual_label": "Đăng xuất trên máy tính chung",
    "question_text": "Sau khi học xong trên máy tính ở phòng Tin học của trường, em nên làm gì trước khi rời khỏi chỗ ngồi?",
    "option_a": "Tắt màn hình và để nguyên tài khoản đang đăng nhập",
    "option_b": "Đăng xuất (thoát) khỏi tài khoản của mình",
    "option_c": "Ghi mật khẩu ra giấy dán lên màn hình cho lần sau",
    "option_d": "",
    "correct_index": 1,
    "explanation": "Đăng xuất khỏi tài khoản trên máy tính dùng chung giúp tránh việc người dùng sau xem hoặc thay đổi dữ liệu của em.",
    "hint": "Trên máy dùng chung, luôn thoát tài khoản trước khi rời đi."
  },
  {
    "id": 5,
    "topic_slug": "scam",
    "school_level": "tieuhoc",
    "difficulty": "Biết",
    "visual": "🎁⚠️",
    "visual_label": "Cảnh giác quà tặng bất ngờ",
    "question_text": "Khi đang xem hoạt hình trên mạng, một cửa sổ bất ngờ hiện lên báo \"Chúc mừng bạn trúng điện thoại miễn phí, bấm vào đây ngay!\". Đây là dấu hiệu của điều gì?",
    "option_a": "Phần thưởng từ nhà trường",
    "option_b": "Quảng cáo hoặc đường link có nguy cơ lừa đảo",
    "option_c": "Thông báo cập nhật bài tập về nhà",
    "option_d": "",
    "correct_index": 1,
    "explanation": "Các thông báo trúng thưởng bất ngờ không rõ nguồn gốc thường là bẫy lừa đảo hoặc chứa phần mềm độc hại.",
    "hint": "Cửa sổ báo trúng quà miễn phí bất ngờ thường không đáng tin."
  },
  {
    "id": 6,
    "topic_slug": "scam",
    "school_level": "tieuhoc",
    "difficulty": "Biết",
    "visual": "🔗🛑",
    "visual_label": "Không bấm đường link lạ",
    "question_text": "Khi gặp một đường link lạ gửi qua tin nhắn, em nên làm gì đầu tiên?",
    "option_a": "Bấm vào xem thử có gì hay không",
    "option_b": "Gửi tiếp cho nhiều bạn khác cùng xem",
    "option_c": "Không bấm vào và hỏi ý kiến bố mẹ hoặc thầy cô",
    "option_d": "",
    "correct_index": 2,
    "explanation": "Tuyệt đối không bấm vào đường link lạ; hãy hỏi người lớn để kiểm tra độ an toàn trước.",
    "hint": "Khi chưa rõ đường link có an toàn không, hãy dừng lại và hỏi người lớn."
  },
  {
    "id": 7,
    "topic_slug": "scam",
    "school_level": "tieuhoc",
    "difficulty": "Hiểu",
    "visual": "🎭🕹️",
    "visual_label": "Cảnh giác người lạ tặng quà game",
    "question_text": "Vì sao một người lạ trên mạng có thể giả làm nhân vật hoạt hình hoặc tặng quà miễn phí trong game để nhắn tin cho em?",
    "option_a": "Vì họ muốn lừa em cung cấp thông tin cá nhân hoặc mật khẩu",
    "option_b": "Vì họ có quá nhiều quà nên muốn phát cho mọi người",
    "option_c": "Vì trò chơi bắt buộc người chơi phải kết bạn với người lạ",
    "option_d": "",
    "correct_index": 0,
    "explanation": "Kẻ xấu thường dùng quà tặng hấp dẫn để tạo lòng tin, từ đó đánh cắp tài khoản hoặc thông tin cá nhân của trẻ em.",
    "hint": "Người lạ trên mạng thường dùng quà miễn phí để lấy lòng tin."
  },
  {
    "id": 8,
    "topic_slug": "scam",
    "school_level": "tieuhoc",
    "difficulty": "Vận dụng",
    "visual": "💎🚫",
    "visual_label": "Từ chối tin nhắn giả mạo Admin",
    "question_text": "Trong một trò chơi trực tuyến, nhân vật tên \"Admin_QuaTang\" nhắn cho Minh: \"Gửi cho chú tên đăng nhập và mật khẩu để chú nạp kim cương miễn phí nhé!\". Minh nên chọn cách xử lý nào?",
    "option_a": "Gửi mật khẩu ngay để nhận kim cương",
    "option_b": "Chỉ gửi tên đăng nhập, không gửi mật khẩu",
    "option_c": "Từ chối, không trả lời và báo ngay cho bố mẹ biết",
    "option_d": "",
    "correct_index": 2,
    "explanation": "Không một quản trị viên hợp pháp nào yêu cầu người chơi cung cấp mật khẩu. Minh cần từ chối và báo cho bố mẹ ngay.",
    "hint": "Quản trị viên thật không bao giờ xin mật khẩu của người chơi."
  },
  {
    "id": 9,
    "topic_slug": "privacy",
    "school_level": "tieuhoc",
    "difficulty": "Biết",
    "visual": "🪪🔒",
    "visual_label": "Nhận biết thông tin cá nhân",
    "question_text": "Thông tin nào sau đây thuộc về danh tính số và thông tin cá nhân cần được bảo vệ?",
    "option_a": "Tên một loài hoa em thích",
    "option_b": "Họ tên, ngày sinh, địa chỉ nhà, số điện thoại",
    "option_c": "Tên nhân vật trong truyện cổ tích",
    "option_d": "",
    "correct_index": 1,
    "explanation": "Họ tên, ngày sinh, địa chỉ nhà và số điện thoại là thông tin định danh cá nhân, cần giữ kín khi tham gia môi trường số.",
    "hint": "Chọn nhóm thông tin có thể xác định chính xác em là ai và sống ở đâu."
  },
  {
    "id": 10,
    "topic_slug": "privacy",
    "school_level": "tieuhoc",
    "difficulty": "Biết",
    "visual": "📸🏫",
    "visual_label": "Không đăng ảnh lộ địa chỉ",
    "question_text": "Hình ảnh nào sau đây em không nên đăng công khai trên mạng?",
    "option_a": "Bức tranh phong cảnh em tự vẽ",
    "option_b": "Ảnh chụp biển tên trường, lớp và địa chỉ nhà của em",
    "option_c": "Ảnh một bông hoa trong công viên",
    "option_d": "",
    "correct_index": 1,
    "explanation": "Ảnh có tên trường, lớp hoặc địa chỉ nhà có thể giúp người xấu biết chính xác nơi em học tập và sinh sống.",
    "hint": "Tránh đăng ảnh làm lộ nơi em học hoặc địa chỉ nhà."
  },
  {
    "id": 11,
    "topic_slug": "privacy",
    "school_level": "tieuhoc",
    "difficulty": "Hiểu",
    "visual": "👨‍👩‍👧🛡️",
    "visual_label": "Hỏi ý kiến bố mẹ trước khi điền thông tin",
    "question_text": "Vì sao em cần hỏi ý kiến bố mẹ trước khi điền thông tin cá nhân vào một trang web hoặc ứng dụng mới?",
    "option_a": "Vì bố mẹ biết trang web đó có an toàn và đáng tin cậy hay không",
    "option_b": "Vì bố mẹ gõ bàn phím nhanh hơn em",
    "option_c": "Vì trang web chỉ nhận thông tin từ người lớn",
    "option_d": "",
    "correct_index": 0,
    "explanation": "Người lớn sẽ giúp kiểm tra độ tin cậy và chính sách quyền riêng tư của dịch vụ số để bảo vệ dữ liệu của em.",
    "hint": "Bố mẹ giúp kiểm tra xem trang web có đáng tin cậy hay không."
  },
  {
    "id": 12,
    "topic_slug": "privacy",
    "school_level": "tieuhoc",
    "difficulty": "Vận dụng",
    "visual": "🐰✨",
    "visual_label": "Đặt biệt danh ẩn danh an toàn",
    "question_text": "Khi đăng ký một trò chơi đố vui học tập, màn hình hỏi \"Tên hiển thị của bạn là gì?\". Để bảo vệ quyền riêng tư, bạn Lan nên đặt tên hiển thị như thế nào?",
    "option_a": "NguyenThiLan_Lop4A_TruongKimDong",
    "option_b": "Lan_0912345678",
    "option_c": "ThoTrangHamHoc",
    "option_d": "",
    "correct_index": 2,
    "explanation": "Sử dụng biệt danh vui vẻ, không chứa họ tên đầy đủ, số điện thoại hay địa chỉ giúp bảo vệ danh tính cá nhân trên mạng.",
    "hint": "Chọn biệt danh vui nhộn, không có tên thật, lớp hay số điện thoại."
  },
  {
    "id": 13,
    "topic_slug": "netiquette",
    "school_level": "tieuhoc",
    "difficulty": "Biết",
    "visual": "💬🚫",
    "visual_label": "Nhận diện bắt nạt trên mạng",
    "question_text": "Hành vi nào sau đây là biểu hiện của bắt nạt trên mạng?",
    "option_a": "Khen tranh vẽ của bạn rất đẹp",
    "option_b": "Nhắn tin trêu chọc, xúc phạm, nói xấu bạn nhiều lần trên nhóm chat",
    "option_c": "Nhắc bạn nhớ làm bài tập nhóm",
    "option_d": "",
    "correct_index": 1,
    "explanation": "Bắt nạt trên mạng là hành vi cố ý đe dọa, xúc phạm, làm tổn thương tinh thần người khác qua tin nhắn, Internet hoặc mạng xã hội.",
    "hint": "Bắt nạt trên mạng là hành vi cố ý làm tổn thương bạn khác."
  },
  {
    "id": 14,
    "topic_slug": "netiquette",
    "school_level": "tieuhoc",
    "difficulty": "Biết",
    "visual": "🙏📱",
    "visual_label": "Nhắn tin lễ phép với thầy cô",
    "question_text": "Khi nhắn tin hỏi bài thầy cô giáo trên ứng dụng học tập, em nên dùng lời lẽ như thế nào?",
    "option_a": "Viết trống không, ngắn gọn cho nhanh",
    "option_b": "Lễ phép, có lời chào hỏi và cảm ơn rõ ràng",
    "option_c": "Viết toàn bộ bằng chữ IN HOA",
    "option_d": "",
    "correct_index": 1,
    "explanation": "Nghi thức số yêu cầu giao tiếp lịch sự, lễ phép và phù hợp với từng đối tượng, đặc biệt là với thầy cô và người lớn.",
    "hint": "Giao tiếp trên mạng cũng cần lễ phép như ngoài đời thực."
  },
  {
    "id": 15,
    "topic_slug": "netiquette",
    "school_level": "tieuhoc",
    "difficulty": "Hiểu",
    "visual": "❤️🤝",
    "visual_label": "Tôn trọng cảm xúc của bạn bè",
    "question_text": "Vì sao em không nên viết bình luận chê bai ngoại hình hoặc chế ảnh trêu đùa bạn trên mạng?",
    "option_a": "Vì bình luận đó tốn nhiều dung lượng mạng",
    "option_b": "Vì lời nói trên mạng vẫn có thể làm bạn buồn, tổn thương và ảnh hưởng danh tiếng của bạn",
    "option_c": "Vì máy tính sẽ tự động xóa bình luận đó",
    "option_d": "",
    "correct_index": 1,
    "explanation": "Giao tiếp trên môi trường số tác động thật đến cảm xúc và sức khỏe tinh thần của người khác, cần tôn trọng bạn bè như ngoài đời thực.",
    "hint": "Lời nói trên mạng có thể gây tổn thương thật đến cảm xúc người khác."
  },
  {
    "id": 16,
    "topic_slug": "netiquette",
    "school_level": "tieuhoc",
    "difficulty": "Vận dụng",
    "visual": "🛡️📢",
    "visual_label": "Ứng phó khi bị bắt nạt online",
    "question_text": "Bạn Nam bị một tài khoản lạ nhắn tin chửi mắng, dọa nạt trong lúc chơi game. Nam nên làm gì?",
    "option_a": "Nhắn tin chửi lại thật gay gắt để không bị thua kém",
    "option_b": "Im lặng chịu đựng và không nói với ai",
    "option_c": "Không trả lời, chụp lại màn hình, chặn tài khoản đó và báo cho bố mẹ hoặc thầy cô",
    "option_d": "",
    "correct_index": 2,
    "explanation": "Khi gặp bắt nạt trên mạng, cách an toàn nhất là không đôi co, lưu lại bằng chứng, chặn tài khoản xấu và tìm sự giúp đỡ từ người lớn.",
    "hint": "Không đôi co, hãy lưu bằng chứng, chặn và báo người lớn."
  },
  {
    "id": 17,
    "topic_slug": "copyright",
    "school_level": "tieuhoc",
    "difficulty": "Biết",
    "visual": "©️🎨",
    "visual_label": "Hiểu về bản quyền tác phẩm",
    "question_text": "\"Bản quyền\" đối với một bức tranh vẽ hoặc bài thơ đăng trên mạng có nghĩa là gì?",
    "option_a": "Ai cũng có thể nhận mình là tác giả",
    "option_b": "Quyền của người đã sáng tạo ra tác phẩm đó",
    "option_c": "Tác phẩm đó không bao giờ được chia sẻ",
    "option_d": "",
    "correct_index": 1,
    "explanation": "Bản quyền bảo vệ quyền lợi hợp pháp của tác giả – người đã bỏ công sức sáng tạo ra nội dung số đó.",
    "hint": "Bản quyền gắn liền với người đã sáng tạo ra tác phẩm."
  },
  {
    "id": 18,
    "topic_slug": "copyright",
    "school_level": "tieuhoc",
    "difficulty": "Biết",
    "visual": "🖼️✍️",
    "visual_label": "Ghi nguồn khi dùng ảnh trên mạng",
    "question_text": "Khi em tải một bức ảnh đẹp từ Internet để chèn vào bài thuyết trình của mình, em cần làm gì để tôn trọng tác giả?",
    "option_a": "Xóa tên tác giả trên ảnh đi cho đẹp",
    "option_b": "Ghi rõ nguồn hoặc tên tác giả của bức ảnh",
    "option_c": "Nói với cả lớp là ảnh do em tự chụp",
    "option_d": "",
    "correct_index": 1,
    "explanation": "Ghi chú nguồn và tên tác giả là quy tắc cơ bản thể hiện sự trung thực và tôn trọng bản quyền nội dung số.",
    "hint": "Luôn ghi rõ nguồn hoặc tên tác giả khi dùng tài nguyên của người khác."
  },
  {
    "id": 19,
    "topic_slug": "copyright",
    "school_level": "tieuhoc",
    "difficulty": "Hiểu",
    "visual": "📝✨",
    "visual_label": "Trung thực khi làm bài tập",
    "question_text": "Vì sao em không nên sao chép nguyên văn bài văn mẫu trên mạng rồi nộp cho cô giáo như bài tự làm của mình?",
    "option_a": "Vì làm vậy là thiếu trung thực, vi phạm bản quyền và em sẽ không tiến bộ",
    "option_b": "Vì chữ trên mạng có phông chữ khác với vở viết",
    "option_c": "Vì bài văn trên mạng lúc nào cũng rất ngắn",
    "option_d": "",
    "correct_index": 0,
    "explanation": "Tự viết bài giúp em rèn luyện tư duy; sao chép bài người khác là hành vi đạo văn và không tôn trọng quyền tác giả.",
    "hint": "Sao chép nguyên văn bài người khác là thiếu trung thực và không giúp em học tốt hơn."
  },
  {
    "id": 20,
    "topic_slug": "copyright",
    "school_level": "tieuhoc",
    "difficulty": "Vận dụng",
    "visual": "🎵✅",
    "visual_label": "Chọn nhạc nền hợp pháp cho video",
    "question_text": "Nhóm của Hoa muốn dùng một đoạn nhạc nền cho video giới thiệu lớp học. Hoa nên chọn nguồn nhạc nào dưới đây?",
    "option_a": "Tải lậu một bài hát có bản quyền từ trang web không rõ nguồn gốc",
    "option_b": "Chọn bản nhạc trong thư viện âm thanh miễn phí cho phép dùng cho học tập và ghi nguồn",
    "option_c": "Lấy nhạc của kênh khác mà không xin phép và không ghi nguồn",
    "option_d": "",
    "correct_index": 1,
    "explanation": "Sử dụng tài nguyên miễn phí có giấy phép cho phép sử dụng và ghi rõ nguồn là cách làm đúng quy định về bản quyền số.",
    "hint": "Ưu tiên thư viện âm thanh miễn phí hợp pháp và nhớ ghi nguồn."
  },
  {
    "id": 21,
    "topic_slug": "password",
    "school_level": "thcs",
    "difficulty": "Biết",
    "question_text": "Xác thực hai yếu tố (2FA) khi đăng nhập tài khoản là gì?",
    "option_a": "Nhập lại cùng một mật khẩu đăng nhập hai lần liên tiếp để kiểm tra lỗi gõ",
    "option_b": "Kết hợp mật khẩu với bước xác minh thứ hai (mã OTP hoặc ứng dụng xác thực)",
    "option_c": "Đăng nhập cùng một tài khoản trên hai thiết bị cá nhân song song cùng lúc",
    "option_d": "Đặt hai mật khẩu giống hệt nhau cho tài khoản email và mạng xã hội cá nhân của mình",
    "correct_index": 1,
    "explanation": "Xác thực hai yếu tố tạo thêm lớp bảo vệ thứ hai, giúp ngăn kẻ xấu truy cập ngay cả khi chúng biết mật khẩu của bạn.",
    "hint": "2FA kết hợp mật khẩu với một bước xác minh độc lập thứ hai."
  },
  {
    "id": 22,
    "topic_slug": "password",
    "school_level": "thcs",
    "difficulty": "Biết",
    "question_text": "Biện pháp nào sau đây giúp bảo vệ thiết bị số khỏi phần mềm độc hại?",
    "option_a": "Tải các bản ứng dụng bẻ khóa (crack) miễn phí từ những trang chia sẻ không rõ nguồn gốc",
    "option_b": "Tắt phần mềm diệt vi-rút mặc định để máy tính chạy nhanh hơn",
    "option_c": "Cập nhật hệ điều hành, ứng dụng thường xuyên và chỉ tải từ kho nguồn chính thức",
    "option_d": "Cắm trực tiếp mọi chiếc USB lạ nhặt được vào máy tính để kiểm tra nội dung bên trong",
    "correct_index": 2,
    "explanation": "Cập nhật phần mềm giúp vá các lỗ hổng bảo mật, còn tải ứng dụng từ kho chính thức giúp giảm nguy cơ nhiễm mã độc.",
    "hint": "Ưu tiên cập nhật bản vá bảo mật và tải ứng dụng từ nguồn uy tín."
  },
  {
    "id": 23,
    "topic_slug": "password",
    "school_level": "thcs",
    "difficulty": "Hiểu",
    "question_text": "Vì sao không nên dùng chung một mật khẩu cho cả email, mạng xã hội và tài khoản học tập?",
    "option_a": "Vì phần lớn trang web sẽ khóa tài khoản nếu phát hiện trùng mật khẩu",
    "option_b": "Vì nếu một tài khoản bị lộ, kẻ xấu có thể dễ dàng chiếm đoạt tất cả các tài khoản còn lại",
    "option_c": "Vì trình duyệt phải mã hóa nhiều lần khiến tốc độ truy cập mạng giảm đi",
    "option_d": "Vì mật khẩu dùng chung trên nhiều dịch vụ sẽ tự động hết hạn sau một tuần",
    "correct_index": 1,
    "explanation": "Dùng mật khẩu riêng biệt cho từng dịch vụ giúp cô lập rủi ro, tránh hiệu ứng dây chuyền khi một dịch vụ bị rò rỉ dữ liệu.",
    "hint": "Hãy nghĩ đến rủi ro dây chuyền khi một tài khoản bị lộ mật khẩu."
  },
  {
    "id": 24,
    "topic_slug": "password",
    "school_level": "thcs",
    "difficulty": "Vận dụng",
    "question_text": "Huy nhận được email thông báo có thiết bị lạ vừa đăng nhập vào tài khoản mạng xã hội của mình tại một tỉnh khác. Huy nên thực hiện thứ tự hành động nào dưới đây?",
    "option_a": "Bỏ qua email vì định vị mạng xã hội thường báo sai vị trí tỉnh",
    "option_b": "Đổi mật khẩu mạnh ngay, đăng xuất tất cả thiết bị lạ và bật xác thực 2FA",
    "option_c": "Đăng bài công khai lên trang cá nhân để hỏi xem bạn bè nào đang đăng nhập nhầm máy của mình",
    "option_d": "Gỡ cài đặt ứng dụng mạng xã hội khỏi điện thoại nhưng vẫn giữ nguyên toàn bộ mật khẩu cũ",
    "correct_index": 1,
    "explanation": "Khi nghi ngờ bị truy cập trái phép, cần đổi mật khẩu ngay, ngắt phiên đăng nhập từ thiết bị lạ và kích hoạt 2FA để khóa chặt tài khoản.",
    "hint": "Cần xử lý triệt để: đổi mật khẩu, đá thiết bị lạ và bật 2FA."
  },
  {
    "id": 25,
    "topic_slug": "scam",
    "school_level": "thcs",
    "difficulty": "Biết",
    "question_text": "Hình thức lừa đảo giả mạo tin nhắn, email hoặc trang web của tổ chức uy tín để đánh cắp thông tin đăng nhập gọi là gì?",
    "option_a": "Tấn công giả mạo (Phishing)",
    "option_b": "Sao lưu dữ liệu định kỳ (Backup)",
    "option_c": "Mã hóa đường truyền (Encryption)",
    "option_d": "Đồng bộ đám mây (Cloud Sync)",
    "correct_index": 0,
    "explanation": "Phishing là kỹ thuật kẻ xấu giả danh ngân hàng, nhà trường hoặc mạng xã hội để lừa người dùng tự nhập mật khẩu hoặc mã OTP.",
    "hint": "Đây là thuật ngữ tiếng Anh chỉ hành vi 'câu' thông tin đăng nhập."
  },
  {
    "id": 26,
    "topic_slug": "scam",
    "school_level": "thcs",
    "difficulty": "Biết",
    "question_text": "Dấu hiệu nào sau đây thường thấy ở một đường link giả mạo (lừa đảo)?",
    "option_a": "Tên miền viết sai chính tả nhẹ (faceb00k-login.xyz) kèm lời thúc giục khẩn cấp",
    "option_b": "Đường dẫn đăng công khai trên cổng thông tin chính thức của trường",
    "option_c": "Liên kết dẫn tới kho học liệu và sách giáo khoa điện tử của Bộ Giáo dục và Đào tạo",
    "option_d": "Trang web hiển thị hướng dẫn sử dụng chi tiết trước khi đăng nhập",
    "correct_index": 0,
    "explanation": "Kẻ lừa đảo thường tạo tên miền gần giống trang thật kèm nội dung hối thúc (\"tài khoản sắp bị khóa sau 5 phút\") để nạn nhân mất cảnh giác.",
    "hint": "Chú ý kỹ các ký tự lạ trong tên miền và tâm lý hối thúc."
  },
  {
    "id": 27,
    "topic_slug": "scam",
    "school_level": "thcs",
    "difficulty": "Hiểu",
    "question_text": "Vì sao tin nhắn mượn tiền từ tài khoản mạng xã hội của người thân hoặc bạn bè vẫn cần được kiểm chứng trước khi chuyển tiền?",
    "option_a": "Vì tài khoản của họ có thể đã bị kẻ xấu chiếm quyền (hack) để lừa đảo người quen",
    "option_b": "Vì mạng xã hội hiện nay đều cấm nhắn tin trao đổi về tiền bạc",
    "option_c": "Vì người thân và bạn bè thường chỉ gọi điện trực tiếp chứ rất ít khi sử dụng tin nhắn chat",
    "option_d": "Vì hệ thống máy chủ mạng có thể tự động chuyển nhầm tin nhắn sang tài khoản người dùng khác",
    "correct_index": 0,
    "explanation": "Chiếm quyền tài khoản rồi nhắn tin vay tiền người thân là kịch bản lừa đảo rất phổ biến; cần gọi điện thoại trực tiếp để xác minh.",
    "hint": "Tài khoản mạng xã hội của người quen hoàn toàn có thể bị chiếm quyền."
  },
  {
    "id": 28,
    "topic_slug": "scam",
    "school_level": "thcs",
    "difficulty": "Vận dụng",
    "question_text": "Trang nhận được tin nhắn từ tài khoản Facebook của bạn thân nhờ \"bình chọn cho em gái thi vẽ tranh\" kèm một đường link lạ yêu cầu đăng nhập tài khoản Facebook và nhập mã OTP gửi về điện thoại. Trang nên làm gì?",
    "option_a": "Nhập tài khoản Facebook và mã OTP ngay để kịp bình chọn giúp em gái bạn thân trước khi hết hạn",
    "option_b": "Chỉ nhập tên đăng nhập với mật khẩu Facebook, không nhập mã OTP",
    "option_c": "Không bấm link, gọi trực tiếp cho bạn thân xác minh và cảnh báo nguy cơ bị chiếm tài khoản",
    "option_d": "Chuyển tiếp đường link bình chọn vào nhóm chat lớp để các bạn cùng bấm",
    "correct_index": 2,
    "explanation": "Không có cuộc thi hợp pháp nào yêu cầu đăng nhập Facebook qua trang web lạ kèm mã OTP. Trang cần dừng lại và gọi xác minh trực tiếp.",
    "hint": "Bình chọn qua link lạ đòi mật khẩu + OTP là bẫy chiếm tài khoản."
  },
  {
    "id": 29,
    "topic_slug": "privacy",
    "school_level": "thcs",
    "difficulty": "Biết",
    "question_text": "\"Chính sách Quyền riêng tư\" (Privacy Policy) của một dịch vụ số dùng để làm gì?",
    "option_a": "Nêu rõ cách dịch vụ thu thập, sử dụng, lưu trữ và bảo vệ dữ liệu cá nhân người dùng",
    "option_b": "Giới thiệu chi tiết toàn bộ tính năng mới và gói dịch vụ nâng cấp",
    "option_c": "Hướng dẫn người dùng tự khắc phục sự cố phần cứng trên điện thoại",
    "option_d": "Công bố bảng giá niêm yết và chế độ bảo hành của thiết bị điện tử",
    "correct_index": 0,
    "explanation": "Chính sách Quyền riêng tư giúp người dùng hiểu rõ dữ liệu cá nhân của mình sẽ được dịch vụ số xử lý như thế nào.",
    "hint": "Tài liệu này giải thích cách ứng dụng thu thập và xử lý dữ liệu người dùng."
  },
  {
    "id": 30,
    "topic_slug": "privacy",
    "school_level": "thcs",
    "difficulty": "Biết",
    "question_text": "\"Dấu chân số\" (Digital Footprint) là gì?",
    "option_a": "Số bước chân và quãng đường vận động ghi nhận trên đồng hồ thông minh",
    "option_b": "Dữ liệu, lịch sử truy cập, bình luận và hình ảnh người dùng để lại trên mạng",
    "option_c": "Dữ liệu sinh trắc học dấu vân tay dùng để mở khóa màn hình điện thoại di động hàng ngày",
    "option_d": "Danh sách toàn bộ các phần mềm và trò chơi đã từng được cài đặt trên máy tính cá nhân",
    "correct_index": 1,
    "explanation": "Mọi bài đăng, bình luận, lượt thích hay thông tin chia sẻ trên mạng đều tạo thành dấu chân số và có thể tồn tại lâu dài.",
    "hint": "Mỗi hoạt động của bạn trên Internet đều để lại dấu vết dữ liệu."
  },
  {
    "id": 31,
    "topic_slug": "privacy",
    "school_level": "thcs",
    "difficulty": "Hiểu",
    "question_text": "Khi cài đặt một ứng dụng đèn pin trên điện thoại, vì sao em cần cân nhắc nếu ứng dụng đó yêu cầu quyền truy cập Danh bạ, Tin nhắn và Vị trí?",
    "option_a": "Vì các quyền đó không phục vụ đèn pin, dễ dẫn đến thu thập trái phép dữ liệu cá nhân",
    "option_b": "Vì cấp nhiều quyền cùng lúc khiến đèn flash điện thoại sáng yếu đi",
    "option_c": "Vì hệ điều hành điện thoại chỉ cho phép mỗi ứng dụng nhận tối đa một quyền truy cập duy nhất",
    "option_d": "Vì ứng dụng đèn pin cần đọc danh bạ mới có thể bật đèn sáng được",
    "correct_index": 0,
    "explanation": "Chỉ nên cấp những quyền thực sự cần thiết cho chức năng của ứng dụng để hạn chế việc bị thu thập dữ liệu cá nhân quá mức.",
    "hint": "Hãy đối chiếu quyền ứng dụng đòi hỏi với chức năng thật sự của nó."
  },
  {
    "id": 32,
    "topic_slug": "privacy",
    "school_level": "thcs",
    "difficulty": "Vận dụng",
    "question_text": "Lớp 8A vừa chụp ảnh tập thể có cả các bạn không thích xuất hiện trên mạng xã hội. Trước khi đăng ảnh lên trang cá nhân ở chế độ công khai, Dũng nên làm gì?",
    "option_a": "Đăng công khai ngay trên trang cá nhân vì ảnh tập thể chụp đẹp và có mặt mình trong khung hình",
    "option_b": "Hỏi ý kiến các bạn, đặt quyền riêng tư phù hợp và không gắn thẻ khi chưa được đồng ý",
    "option_c": "Cắt bớt khung hình chỉ giữ lại nhóm bạn thân rồi đăng công khai kèm đầy đủ tên trường và địa chỉ",
    "option_d": "Chia sẻ ảnh lên các hội nhóm học sinh công cộng để thu hút thêm thật nhiều lượt thích và bình luận",
    "correct_index": 1,
    "explanation": "Bảo vệ quyền riêng tư trong môi trường số không chỉ là bảo vệ bản thân mà còn tôn trọng quyền riêng tư và hình ảnh của người khác.",
    "hint": "Cần tôn trọng sự đồng ý và quyền riêng tư hình ảnh của các bạn trong ảnh."
  },
  {
    "id": 33,
    "topic_slug": "netiquette",
    "school_level": "thcs",
    "difficulty": "Biết",
    "question_text": "Nghi thức số (digital etiquette) là gì?",
    "option_a": "Kỹ năng tháo lắp và vệ sinh linh kiện phần cứng của máy tính",
    "option_b": "Tập hợp quy tắc, chuẩn mực và hành vi ứng xử phù hợp trên môi trường số",
    "option_c": "Quy trình thiết kế bố cục màu sắc và giao diện website trực quan cho người dùng cuối",
    "option_d": "Các bước cấu hình bộ phát mạng không dây Wi-Fi ổn định trong phạm vi gia đình và lớp học",
    "correct_index": 1,
    "explanation": "Nghi thức số bao gồm các chuẩn mực ứng xử văn minh, tôn trọng người khác khi giao tiếp qua Internet, mạng xã hội, email và nền tảng trực tuyến.",
    "hint": "Đây là bộ chuẩn mực giao tiếp văn minh trên môi trường mạng."
  },
  {
    "id": 34,
    "topic_slug": "netiquette",
    "school_level": "thcs",
    "difficulty": "Biết",
    "question_text": "Trước khi chia sẻ một tin tức gây sốc trên mạng xã hội, hành động nào sau đây thể hiện trách nhiệm của công dân số?",
    "option_a": "Chia sẻ ngay lập tức lên trang cá nhân để trở thành người cập nhật thông tin sớm nhất",
    "option_b": "Kiểm chứng độ tin cậy của thông tin qua báo chí hoặc cơ quan chính thống",
    "option_c": "Viết thêm bình luận giật gân, phóng đại nội dung nhằm thu hút thật nhiều người tương tác",
    "option_d": "Gắn thẻ thật nhiều bạn bè vào phần bình luận bài viết dù chưa xác định rõ đúng hay sai",
    "correct_index": 1,
    "explanation": "Kiểm tra tính xác thực của thông tin trước khi chia sẻ giúp ngăn chặn tin giả và tránh gây hoang mang cho cộng đồng.",
    "hint": "Luôn kiểm chứng thông tin từ nguồn chính thống trước khi chia sẻ."
  },
  {
    "id": 35,
    "topic_slug": "netiquette",
    "school_level": "thcs",
    "difficulty": "Hiểu",
    "question_text": "Vì sao trong giao tiếp trực tuyến cần chú ý đến sự đa dạng về văn hóa và thế hệ?",
    "option_a": "Vì tiếng lóng hay biểu tượng có thể bị hiểu nhầm, gây thiếu tôn trọng với đối tượng khác",
    "option_b": "Vì mỗi thế hệ sử dụng một hạ tầng đường truyền Internet riêng biệt",
    "option_c": "Vì người lớn tuổi tại các gia đình hoàn toàn không sử dụng điện thoại thông minh hay mạng xã hội",
    "option_d": "Vì quy tắc giao tiếp văn minh trên mạng chỉ áp dụng cho học sinh",
    "correct_index": 0,
    "explanation": "Nhận thức sự đa dạng văn hóa và thế hệ giúp điều chỉnh ngôn từ, phong cách giao tiếp phù hợp, tránh xung đột không đáng có.",
    "hint": "Cách dùng từ ngữ hay biểu tượng cảm xúc có thể mang nghĩa khác nhau tùy đối tượng."
  },
  {
    "id": 36,
    "topic_slug": "netiquette",
    "school_level": "thcs",
    "difficulty": "Vận dụng",
    "question_text": "Trong nhóm chat của lớp, một vài bạn bắt đầu gửi ảnh chế và bình luận chế giễu bạn K. vì bạn trả lời sai trên lớp. Là thành viên trong nhóm, em nên ứng xử thế nào?",
    "option_a": "Thả biểu tượng cười theo các bình luận trêu chọc để hòa đồng với nhóm lớp",
    "option_b": "Chụp ảnh màn hình gửi sang các nhóm lớp khác để cùng bàn tán thêm",
    "option_c": "Không hùa theo, nhắc giữ tôn trọng, động viên bạn K. và báo giáo viên nếu tình trạng tiếp diễn",
    "option_d": "Lặng lẽ bấm rời khỏi nhóm chat chung của lớp và không trao đổi thêm",
    "correct_index": 2,
    "explanation": "Không cổ vũ bắt nạt trên mạng, biết bảo vệ bạn bè và tìm sự hỗ trợ từ thầy cô là cách ứng xử văn minh và có trách nhiệm.",
    "hint": "Đứng về phía lẽ phải, bảo vệ bạn và báo thầy cô nếu tình trạng kéo dài."
  },
  {
    "id": 37,
    "topic_slug": "copyright",
    "school_level": "thcs",
    "difficulty": "Biết",
    "question_text": "Ký hiệu © đi kèm tên tác giả và năm xuất bản trên một tài liệu số biểu thị điều gì?",
    "option_a": "Tài liệu được phép tự do sao chép, chỉnh sửa và sử dụng cho mục đích kinh doanh",
    "option_b": "Tài liệu đang được pháp luật bảo hộ quyền tác giả (Copyright)",
    "option_c": "Tài liệu đã hết thời hạn sử dụng và sắp bị xóa khỏi hệ thống",
    "option_d": "Tài liệu kỹ thuật chỉ tương thích riêng với máy tính chạy hệ điều hành Windows",
    "correct_index": 1,
    "explanation": "Ký hiệu © (Copyright) cho biết tác phẩm được bảo hộ quyền tác giả; việc sao chép, chỉnh sửa hay phân phối cần tuân theo quy định bản quyền.",
    "hint": "Ký hiệu © là viết tắt của Copyright (bản quyền)."
  },
  {
    "id": 38,
    "topic_slug": "copyright",
    "school_level": "thcs",
    "difficulty": "Biết",
    "question_text": "Khi trích dẫn một đoạn số liệu từ trang web vào bài báo cáo môn Khoa học tự nhiên, cách làm nào là đúng?",
    "option_a": "Sao chép nguyên văn toàn bộ số liệu vào báo cáo mà không ghi nguồn",
    "option_b": "Đặt ngoặc kép (hoặc diễn đạt lại) và ghi rõ tác giả/tổ chức, tiêu đề, đường dẫn nguồn",
    "option_c": "Chỉnh sửa lại vài từ ngữ diễn đạt rồi ghi tên mình là tác giả trực tiếp nghiên cứu số liệu đó",
    "option_d": "Đưa số liệu vào báo cáo rồi chỉ ghi dòng chú thích chung là \"Nguồn: Google\"",
    "correct_index": 1,
    "explanation": "Trích dẫn cụ thể tên tác giả/tổ chức và nguồn gốc tài liệu vừa đảm bảo tính khoa học, vừa tuân thủ quy tắc tôn trọng bản quyền.",
    "hint": "Trích dẫn đúng cần nêu rõ tác giả/tổ chức, tiêu đề và đường dẫn nguồn."
  },
  {
    "id": 39,
    "topic_slug": "copyright",
    "school_level": "thcs",
    "difficulty": "Hiểu",
    "question_text": "Điểm khác biệt cơ bản giữa việc dùng hình ảnh có giấy phép Creative Commons (CC) và hình ảnh giữ toàn bộ bản quyền (All Rights Reserved) là gì?",
    "option_a": "Ảnh CC cho phép dùng lại theo điều kiện tác giả công bố mà không cần xin phép từng lần",
    "option_b": "Ảnh gắn giấy phép CC luôn có độ phân giải thấp và chất lượng mờ hơn ảnh All Rights Reserved",
    "option_c": "Ảnh All Rights Reserved vẫn được dùng tự do trên mạng miễn là người dùng không in ra bản giấy",
    "option_d": "Ảnh gắn giấy phép CC là ảnh không có tác giả xác định nên không bao giờ cần phải ghi chú nguồn",
    "correct_index": 0,
    "explanation": "Giấy phép Creative Commons giúp tác giả chia sẻ tác phẩm linh hoạt hơn, nhưng người dùng vẫn phải tuân thủ đúng điều kiện đi kèm (ví dụ CC BY yêu cầu ghi công).",
    "hint": "Creative Commons là hệ thống giấy phép chia sẻ mở kèm điều kiện rõ ràng."
  },
  {
    "id": 40,
    "topic_slug": "copyright",
    "school_level": "thcs",
    "difficulty": "Vận dụng",
    "question_text": "Nhóm của An tìm thấy một bộ ảnh minh họa đẹp gắn giấy phép CC BY-NC (Ghi công – Phi thương mại). Nhóm có thể sử dụng bộ ảnh này trong trường hợp nào dưới đây?",
    "option_a": "In hình ảnh lên áo thun bán gây quỹ mà không ghi tên tác giả",
    "option_b": "Chèn vào bài thuyết trình học tập (phi thương mại) và ghi rõ tên tác giả, nguồn ảnh",
    "option_c": "Dùng làm hình ảnh quảng cáo trực tuyến cho gian hàng bán đồ ăn vặt và dụng cụ học tập của lớp",
    "option_d": "Chỉnh sửa lại màu sắc hình ảnh rồi đăng ký bản quyền độc quyền dưới tên đại diện của nhóm mình",
    "correct_index": 1,
    "explanation": "Giấy phép CC BY-NC cho phép sử dụng cho mục đích phi thương mại (như học tập) với điều kiện phải ghi công tác giả.",
    "hint": "BY = ghi công tác giả, NC = không dùng cho mục đích thương mại."
  },
  {
    "id": 41,
    "topic_slug": "password",
    "school_level": "thpt",
    "difficulty": "Biết",
    "question_text": "Công cụ nào sau đây được khuyến nghị để tạo và lưu trữ an toàn nhiều mật khẩu mạnh, khác nhau cho hàng chục tài khoản trực tuyến?",
    "option_a": "Lưu toàn bộ mật khẩu vào một tệp văn bản thuần (Notepad) đặt ngay ngoài màn hình chính",
    "option_b": "Trình quản lý mật khẩu (Password Manager) uy tín có cơ chế mã hóa",
    "option_c": "Gửi danh sách toàn bộ tên đăng nhập và mật khẩu vào hộp thoại chat cá nhân để tiện tra cứu",
    "option_d": "Ghi chú đầy đủ mật khẩu vào mục bài viết hoặc phần lưu trữ công khai trên mạng xã hội",
    "correct_index": 1,
    "explanation": "Trình quản lý mật khẩu giúp tạo mật khẩu ngẫu nhiên có độ phức tạp cao và lưu trữ trong kho mã hóa an toàn.",
    "hint": "Chọn công cụ chuyên dụng có mã hóa để quản lý mật khẩu."
  },
  {
    "id": 42,
    "topic_slug": "password",
    "school_level": "thpt",
    "difficulty": "Biết",
    "question_text": "Khi bắt buộc phải sử dụng mạng Wi-Fi công cộng (ở quán cà phê, sân bay), biện pháp nào giúp giảm thiểu rủi ro bị nghe lén dữ liệu?",
    "option_a": "Truy cập trang web dùng giao thức HTTP không chứng chỉ để tải nhanh hơn",
    "option_b": "Tránh giao dịch tài chính, ưu tiên HTTPS hoặc dùng mạng riêng ảo (VPN) tin cậy",
    "option_c": "Tắt tạm thời tường lửa bảo vệ trên máy tính xách tay để kết nối mạng công cộng ổn định hơn",
    "option_d": "Bật chế độ chia sẻ tệp công cộng (Public File Sharing) nhằm thuận tiện trao đổi tài liệu nhanh",
    "correct_index": 1,
    "explanation": "Mạng Wi-Fi công cộng dễ bị tấn công trung gian (Man-in-the-Middle); cần dùng kết nối mã hóa (HTTPS/VPN) và tránh thao tác nhạy cảm.",
    "hint": "Ưu tiên mã hóa đường truyền (HTTPS/VPN) và tránh giao dịch nhạy cảm."
  },
  {
    "id": 43,
    "topic_slug": "password",
    "school_level": "thpt",
    "difficulty": "Hiểu",
    "question_text": "Vì sao xác thực hai yếu tố bằng ứng dụng xác thực (Authenticator App) hoặc khóa bảo mật vật lý (Security Key) thường được đánh giá an toàn hơn mã OTP gửi qua SMS?",
    "option_a": "Vì OTP qua SMS dễ bị đánh cắp do hoán đổi SIM (SIM swapping) hoặc mã độc đọc tin nhắn",
    "option_b": "Vì nhà mạng viễn thông thường làm chậm tin nhắn mã OTP hơn một giờ",
    "option_c": "Vì khi cài đặt ứng dụng xác thực thì người dùng sẽ không còn phải nhập mật khẩu khi đăng nhập nữa",
    "option_d": "Vì mã OTP qua SMS chỉ nhận được khi điện thoại đang kết nối mạng Wi-Fi",
    "correct_index": 0,
    "explanation": "Ứng dụng tạo mã TOTP hoặc khóa bảo mật gắn trực tiếp với thiết bị, loại bỏ nguy cơ bị chiếm đoạt số điện thoại qua nhà mạng.",
    "hint": "SMS dễ gặp rủi ro liên quan đến SIM swapping và mã độc đọc tin nhắn."
  },
  {
    "id": 44,
    "topic_slug": "password",
    "school_level": "thpt",
    "difficulty": "Vận dụng",
    "question_text": "Bạn Minh kiểm tra trên một trang web cảnh báo rò rỉ dữ liệu uy tín và phát hiện địa chỉ email học tập của mình nằm trong danh sách bị lộ từ một diễn đàn cũ cách đây 2 năm. Minh cần xử lý như thế nào để bảo vệ toàn diện hệ thống tài khoản của mình?",
    "option_a": "Không cần thao tác gì thêm vì sự cố lộ dữ liệu đã xảy ra từ 2 năm trước",
    "option_b": "Chỉ đổi mật khẩu riêng của diễn đàn cũ đó và giữ nguyên các dịch vụ khác",
    "option_c": "Đổi mật khẩu mạnh duy nhất cho mọi tài khoản từng dùng chung mật khẩu cũ, bật 2FA và rà soát đăng nhập",
    "option_d": "Xóa lịch sử duyệt web cùng bộ nhớ đệm cookie trên trình duyệt là đủ an toàn",
    "correct_index": 2,
    "explanation": "Kẻ tấn công thường dùng dữ liệu rò rỉ cũ để thử đăng nhập tự động (Credential Stuffing) vào các dịch vụ khác; cần đổi toàn bộ mật khẩu trùng lặp và bật 2FA.",
    "hint": "Đề phòng tấn công Credential Stuffing vào mọi tài khoản từng dùng chung mật khẩu."
  },
  {
    "id": 45,
    "topic_slug": "scam",
    "school_level": "thpt",
    "difficulty": "Biết",
    "question_text": "Thủ đoạn sử dụng trí tuệ nhân tạo (AI) để giả mạo khuôn mặt và giọng nói của người thân nhằm gọi video vay tiền được gọi là gì?",
    "option_a": "Lừa đảo bằng Deepfake",
    "option_b": "Tối ưu hóa tìm kiếm (SEO)",
    "option_c": "Điện toán đám mây (Cloud)",
    "option_d": "Học máy có giám sát (ML)",
    "correct_index": 0,
    "explanation": "Kẻ xấu dùng công nghệ Deepfake tạo video/âm thanh giả giống người thật, thường kéo dài vài giây rồi viện cớ mạng yếu để ép nạn nhân chuyển tiền gấp.",
    "hint": "Thuật ngữ chỉ công nghệ AI ghép khuôn mặt và giọng nói giả."
  },
  {
    "id": 46,
    "topic_slug": "scam",
    "school_level": "thpt",
    "difficulty": "Biết",
    "question_text": "Trong kịch bản lừa đảo \"việc nhẹ lương cao – cộng tác viên chốt đơn trực tuyến\", dấu hiệu nhận diện rõ nhất là gì?",
    "option_a": "Yêu cầu ứng viên nộp đầy đủ hồ sơ năng lực, kết quả học tập và thư giới thiệu minh bạch",
    "option_b": "Hứa hoa hồng cao bất thường và ép nạp tiền trước để \"làm nhiệm vụ\" hoặc \"mở khóa đơn\"",
    "option_c": "Phỏng vấn trực tiếp tại trụ sở doanh nghiệp có mã số thuế rõ ràng",
    "option_d": "Ký hợp đồng lao động và thanh toán tiền công đúng quy định pháp luật",
    "correct_index": 1,
    "explanation": "Không có công việc hợp pháp nào yêu cầu người lao động phải tự chuyển tiền ứng trước ngày càng lớn để nhận lại hoa hồng.",
    "hint": "Bắt buộc nạp tiền trước để nhận hoa hồng cao là dấu hiệu lừa đảo điển hình."
  },
  {
    "id": 47,
    "topic_slug": "scam",
    "school_level": "thpt",
    "difficulty": "Hiểu",
    "question_text": "Vì sao ngay cả khi một trang web có biểu tượng ổ khóa HTTPS, người dùng vẫn không thể mặc định 100% rằng trang web đó không phải là trang lừa đảo?",
    "option_a": "Vì HTTPS chỉ mã hóa đường truyền; kẻ xấu vẫn đăng ký được chứng chỉ cho tên miền giả",
    "option_b": "Vì biểu tượng ổ khóa trên thanh địa chỉ chỉ là hình trang trí mặc định",
    "option_c": "Vì giao thức bảo mật HTTPS chỉ có tác dụng xác thực trên máy tính bàn chứ không chạy trên điện thoại",
    "option_d": "Vì tất cả các trang web lừa đảo trên Internet đều bị trình duyệt chặn không cho cấp chứng chỉ HTTPS",
    "correct_index": 0,
    "explanation": "HTTPS bảo vệ dữ liệu trên đường truyền chứ không xác nhận chủ sở hữu trang web là đáng tin cậy; cần kiểm tra kỹ tên miền chính xác và nguồn gốc trang.",
    "hint": "HTTPS chỉ đảm bảo mã hóa kết nối, không đồng nghĩa trang web là chính chủ."
  },
  {
    "id": 48,
    "topic_slug": "scam",
    "school_level": "thpt",
    "difficulty": "Vận dụng",
    "question_text": "Một số điện thoại lạ gọi cho học sinh lớp 11 tự xưng là cán bộ công an, thông báo em liên quan đến vụ án rửa tiền, yêu cầu cài một ứng dụng qua tệp .apk gửi trên Zalo để \"xác minh trực tuyến\" và dặn không được nói với gia đình. Cách xử lý đúng nhất là gì?",
    "option_a": "Tải và cài đặt ngay tệp ứng dụng .apk theo hướng dẫn qua Zalo để nhanh chóng chứng minh mình vô tội",
    "option_b": "Cung cấp số CCCD và tài khoản ngân hàng của bố mẹ để họ đối chiếu nhanh",
    "option_c": "Ngắt cuộc gọi ngay, tuyệt đối không cài tệp .apk, báo gia đình và xác minh qua công an địa phương",
    "option_d": "Chuyển một khoản tiền nhỏ vào tài khoản họ chỉ định để tạm giữ xác minh",
    "correct_index": 2,
    "explanation": "Cơ quan công an không làm việc, không yêu cầu cài ứng dụng .apk lạ hay chuyển tiền qua điện thoại. Cài tệp .apk giả mạo sẽ khiến kẻ xấu chiếm quyền điều khiển toàn bộ điện thoại.",
    "hint": "Tuyệt đối không cài file .apk lạ và không làm theo yêu cầu giữ bí mật với gia đình."
  },
  {
    "id": 49,
    "topic_slug": "privacy",
    "school_level": "thpt",
    "difficulty": "Biết",
    "question_text": "Khi quản lý nhiều danh tính số, nguyên tắc tách biệt danh tính được hiểu là gì?",
    "option_a": "Tạo lập hàng trăm tài khoản ảo để bình luận tranh cãi trên các diễn đàn",
    "option_b": "Tách bạch rõ tài khoản học tập/chuyên nghiệp với tài khoản giải trí và kiểm soát quyền hiển thị",
    "option_c": "Công khai toàn bộ thông tin cá nhân giống hệt nhau trên mọi nền tảng số",
    "option_d": "Tuyệt đối không bao giờ khai báo tên thật trên cổng dịch vụ công trực tuyến",
    "correct_index": 1,
    "explanation": "Quản lý danh tính số hiệu quả giúp xây dựng danh tiếng trực tuyến tích cực cho học tập/nghề nghiệp và hạn chế lộ lọt thông tin riêng tư.",
    "hint": "Tách bạch mục đích sử dụng và mức độ công khai của từng tài khoản."
  },
  {
    "id": 50,
    "topic_slug": "privacy",
    "school_level": "thpt",
    "difficulty": "Biết",
    "question_text": "Loại dữ liệu nào sau đây tiềm ẩn rủi ro cao nếu người dùng nhập trực tiếp vào các công cụ AI tạo sinh (Gen AI) công cộng?",
    "option_a": "Đề cương ôn tập kiến thức phổ thông đã được công bố rộng rãi",
    "option_b": "Số CCCD, hồ sơ bệnh án, mật khẩu, dữ liệu mật hoặc thông tin riêng tư của người khác",
    "option_c": "Một đoạn văn nghị luận do chính bản thân tự viết để nhờ công cụ kiểm tra và sửa lỗi chính tả",
    "option_d": "Đề bài và câu hỏi tham khảo về phương pháp chứng minh một bài toán hình học không gian cơ bản",
    "correct_index": 1,
    "explanation": "Dữ liệu nhập vào công cụ AI công cộng có thể được lưu trữ hoặc dùng để huấn luyện mô hình, nên cần bảo vệ dữ liệu cá nhân khi sử dụng AI.",
    "hint": "Không đưa thông tin định danh nhạy cảm hoặc dữ liệu mật lên AI công cộng."
  },
  {
    "id": 51,
    "topic_slug": "privacy",
    "school_level": "thpt",
    "difficulty": "Hiểu",
    "question_text": "Khi đọc Chính sách Quyền riêng tư của một ứng dụng mới, điều khoản nào sau đây đáng lo ngại nhất đối với quyền riêng tư của người dùng?",
    "option_a": "Cam kết áp dụng chuẩn mã hóa mạnh đối với toàn bộ dữ liệu người dùng trong quá trình truyền tải",
    "option_b": "Cho phép người dùng chủ động xem, tải xuất và yêu cầu xóa vĩnh viễn dữ liệu cá nhân bất cứ lúc nào",
    "option_c": "Thu thập vị trí nền liên tục và bán/chia sẻ cho bên thứ ba không rõ ràng mà không cho từ chối",
    "option_d": "Thông báo minh bạch mục đích thu thập địa chỉ email cá nhân chỉ để gửi các cảnh báo bảo mật tài khoản",
    "correct_index": 2,
    "explanation": "Việc thu thập dữ liệu quá mức cần thiết và chia sẻ cho bên thứ ba mà không cho người dùng quyền kiểm soát là dấu hiệu rủi ro lớn về quyền riêng tư.",
    "hint": "Chú ý điều khoản thu thập dữ liệu nền liên tục và chia sẻ không kiểm soát."
  },
  {
    "id": 52,
    "topic_slug": "privacy",
    "school_level": "thpt",
    "difficulty": "Vận dụng",
    "question_text": "Trước kỳ tuyển sinh đại học và nộp hồ sơ học bổng, Vy muốn rà soát lại danh tiếng trực tuyến của mình. Hành động nào sau đây mang lại hiệu quả thực tế nhất?",
    "option_a": "Xóa sạch toàn bộ ứng dụng mạng xã hội khỏi điện thoại cá nhân nhưng không kiểm tra lại các bài đăng cũ",
    "option_b": "Tìm tên/email mình trên mạng, rà soát quyền riêng tư, ẩn bài cũ chưa phù hợp và gỡ quyền app thừa",
    "option_c": "Đổi ảnh đại diện sang màu đen và tắt bình luận công khai trong một ngày",
    "option_d": "Tạo thêm một tài khoản mới nhưng vẫn để nguyên thông tin nhạy cảm ở tài khoản cũ",
    "correct_index": 1,
    "explanation": "Chủ động kiểm toán dấu chân số, thu hồi quyền ứng dụng thừa và kiểm soát nội dung công khai là cách quản lý danh tính số bền vững.",
    "hint": "Kiểm toán toàn diện dấu chân số: tìm tên mình, rà bài cũ và thu hồi quyền app thừa."
  },
  {
    "id": 53,
    "topic_slug": "netiquette",
    "school_level": "thpt",
    "difficulty": "Biết",
    "question_text": "Hành vi tự ý thu thập và đăng tải công khai thông tin cá nhân (địa chỉ nhà, số điện thoại, nơi học tập) của người khác lên mạng nhằm kích động công kích gọi là gì?",
    "option_a": "Doxxing (tiết lộ thông tin cá nhân ác ý)",
    "option_b": "Crowdsourcing (huy động nguồn lực cộng đồng)",
    "option_c": "Brainstorming (kỹ thuật động não tập thể)",
    "option_d": "Fact-checking (kiểm chứng độ xác thực tin)",
    "correct_index": 0,
    "explanation": "Doxxing là hành vi xâm phạm nghiêm trọng quyền riêng tư, đe dọa an toàn thể chất lẫn tinh thần của nạn nhân và có thể vi phạm pháp luật.",
    "hint": "Thuật ngữ chỉ hành vi tung thông tin cá nhân người khác lên mạng để công kích."
  },
  {
    "id": 54,
    "topic_slug": "netiquette",
    "school_level": "thpt",
    "difficulty": "Biết",
    "question_text": "An sinh số (Digital Wellbeing) tập trung vào nội dung nào?",
    "option_a": "Chỉ quan tâm tối ưu tốc độ đường truyền Internet và phần cứng",
    "option_b": "Đánh giá tác động của công nghệ số đến sức khỏe thể chất, tinh thần và cảm xúc",
    "option_c": "Khuyến khích người dùng kết nối và vận hành đồng thời càng nhiều thiết bị số càng tốt",
    "option_d": "Bộ tiêu chuẩn kỹ thuật chỉ áp dụng riêng cho kỹ sư làm việc trong ngành công nghệ thông tin",
    "correct_index": 1,
    "explanation": "An sinh số hướng tới việc cân bằng thời gian sử dụng thiết bị, bảo vệ sức khỏe thể chất, tinh thần và cảm xúc trong môi trường số.",
    "hint": "Digital Wellbeing hướng đến sức khỏe thể chất và tinh thần khi dùng công nghệ."
  },
  {
    "id": 55,
    "topic_slug": "netiquette",
    "school_level": "thpt",
    "difficulty": "Hiểu",
    "question_text": "Khi tham gia tranh luận về một vấn đề xã hội trên diễn đàn trực tuyến, cách tiếp cận nào thể hiện chuẩn mực ứng xử văn minh và tư duy phản biện?",
    "option_a": "Trực tiếp công kích cá nhân và mỉa mai trình độ hiểu biết của những người đưa ra ý kiến trái chiều",
    "option_b": "Phân tích luận điểm bằng dẫn chứng tin cậy, tôn trọng khác biệt và tránh ngôn từ thù địch",
    "option_c": "Kêu gọi bạn bè đồng loạt gửi báo cáo (report) nhằm khóa tài khoản của người không cùng quan điểm",
    "option_d": "Dùng tài khoản ẩn danh bình luận nặng nề rồi lập tức chặn đối phương",
    "correct_index": 1,
    "explanation": "Tranh luận văn minh trên không gian mạng dựa trên lập luận, bằng chứng xác thực và sự tôn trọng nhân phẩm của mọi cá nhân.",
    "hint": "Tranh luận vào luận điểm và dẫn chứng, không công kích cá nhân."
  },
  {
    "id": 56,
    "topic_slug": "netiquette",
    "school_level": "thpt",
    "difficulty": "Vận dụng",
    "question_text": "Một video cắt ghép không rõ ngữ cảnh về một sự việc xảy ra tại trường học đang lan truyền nhanh trên mạng xã hội kèm nhiều bình luận quy chụp gay gắt. Là học sinh THPT, em nên làm gì?",
    "option_a": "Chia sẻ ngay đoạn video kèm dòng trạng thái bày tỏ bức xúc cho mọi người biết",
    "option_b": "Bình luận nêu rõ họ tên và lớp của học sinh trong video cho cộng đồng dễ tìm",
    "option_c": "Không chia sẻ tin chưa kiểm chứng, báo cáo nếu xâm phạm danh dự/riêng tư và chờ thông tin từ trường",
    "option_d": "Tải đoạn video cắt ghép về đăng lại trên kênh cá nhân nhằm tăng thêm lượt xem",
    "correct_index": 2,
    "explanation": "Từ chối tiếp tay cho thông tin chưa kiểm chứng và bảo vệ danh dự, quyền riêng tư của người liên quan thể hiện bản lĩnh công dân số có trách nhiệm.",
    "hint": "Không lan truyền tin chưa kiểm chứng và tôn trọng quyền riêng tư của người trong video."
  },
  {
    "id": 57,
    "topic_slug": "copyright",
    "school_level": "thpt",
    "difficulty": "Biết",
    "question_text": "Giấy phép CC BY-SA (Creative Commons Attribution-ShareAlike) yêu cầu người sử dụng lại tác phẩm phải tuân thủ hai điều kiện nào?",
    "option_a": "Thanh toán đầy đủ phí bản quyền cho tác giả và tuyệt đối không được phép chỉnh sửa tác phẩm",
    "option_b": "Ghi công tác giả gốc (BY) và chia sẻ tác phẩm phái sinh theo cùng giấy phép (SA)",
    "option_c": "Chỉ được phép sử dụng tác phẩm trong tối đa 30 ngày và không được đăng tải lại lên Internet",
    "option_d": "Chỉ cần ghi chú tên tác giả gốc, sau đó được quyền đăng ký bản quyền độc quyền cho bản sửa đổi",
    "correct_index": 1,
    "explanation": "BY (Attribution) yêu cầu ghi nguồn tác giả, còn SA (ShareAlike) yêu cầu mọi bản chỉnh sửa/tạo lập lại phải phát hành dưới giấy phép tương tự.",
    "hint": "BY = Ghi công (Attribution), SA = Chia sẻ tương tự (ShareAlike)."
  },
  {
    "id": 58,
    "topic_slug": "copyright",
    "school_level": "thpt",
    "difficulty": "Biết",
    "question_text": "Khi sử dụng công cụ AI tạo sinh (như tạo văn bản, hình ảnh, mã nguồn) hỗ trợ cho một dự án học tập, việc nào sau đây là đúng về đạo đức và bản quyền số?",
    "option_a": "Khẳng định toàn bộ bài dự án là do bản thân tự nghiên cứu 100% dù phần lớn nội dung do AI tạo ra",
    "option_b": "Minh bạch mức độ dùng AI theo quy định, kiểm chứng thông tin và rà soát rủi ro bản quyền",
    "option_c": "Sao chép nguyên văn câu trả lời của AI vào báo cáo mà không cần đọc lại",
    "option_d": "Yêu cầu AI mô phỏng y hệt phong cách và tác phẩm có bản quyền của họa sĩ khác",
    "correct_index": 1,
    "explanation": "Sử dụng AI có trách nhiệm đòi hỏi tính minh bạch, tự kiểm chứng độ tin cậy và tôn trọng quyền sở hữu trí tuệ.",
    "hint": "Dùng AI có trách nhiệm cần minh bạch, kiểm chứng và tôn trọng bản quyền."
  },
  {
    "id": 59,
    "topic_slug": "copyright",
    "school_level": "thpt",
    "difficulty": "Hiểu",
    "question_text": "Vì sao việc dùng phần mềm bẻ khóa (crack) hoặc tải lậu tài liệu, phim ảnh trên các trang web vi phạm bản quyền vừa sai quy định pháp luật vừa tiềm ẩn rủi ro an toàn thông tin?",
    "option_a": "Vừa xâm phạm bản quyền, vừa dễ nhiễm mã độc đánh cắp dữ liệu hoặc ransomware từ tệp crack",
    "option_b": "Vì phần mềm bản quyền hiện nay đều miễn phí hoàn toàn nên không cần dùng crack",
    "option_c": "Vì các tệp phần mềm bẻ khóa và trang tải lậu chỉ chạy ổn định vào ban đêm",
    "option_d": "Vì các trang chia sẻ lậu thường chặn không cho máy tính lưu tệp về ổ cứng",
    "correct_index": 0,
    "explanation": "Tôn trọng bản quyền phần mềm (hoặc chọn phần mềm mã nguồn mở, bản giáo dục miễn phí hợp pháp) đồng thời bảo vệ thiết bị khỏi mã độc nguy hiểm.",
    "hint": "File crack thường là con đường phát tán mã độc và ransomware."
  },
  {
    "id": 60,
    "topic_slug": "copyright",
    "school_level": "thpt",
    "difficulty": "Vận dụng",
    "question_text": "Câu lạc bộ Truyền thông của trường THPT muốn sản xuất một video tuyên truyền an toàn mạng đăng lên YouTube công khai. Đội ngũ biên tập đã tìm được: (1) ảnh nền gắn nhãn CC0 (Public Domain), (2) đoạn nhạc gắn nhãn CC BY-ND (Ghi công – Không phái sinh), và (3) một đoạn video cắt từ phim chiếu rạp đang có bản quyền. Phương án xử lý nào là đúng quy định bản quyền nhất?",
    "option_a": "Sử dụng cả 3 tài nguyên miễn là chèn dòng chữ \"Nguồn: Sưu tầm\" ở cuối video",
    "option_b": "Dùng ảnh CC0; giữ nguyên nhạc CC BY-ND không biến dạng kèm ghi công; bỏ đoạn phim chưa xin phép",
    "option_c": "Chỉ cần tăng nhanh tốc độ phát và lật ngược khung hình đoạn phim chiếu rạp để tránh bị quét bản quyền",
    "option_d": "Xóa tên tác giả của bản nhạc CC BY-ND để phần giới thiệu cuối video gọn gàng hơn",
    "correct_index": 1,
    "explanation": "Tài nguyên CC0 được dùng tự do; giấy phép ND (NoDerivatives) không cho phép tạo tác phẩm phái sinh/chỉnh sửa; còn phim chiếu rạp có bản quyền không được tự ý trích dùng khi chưa có phép hoặc vượt quá giới hạn ngoại lệ hợp pháp.",
    "hint": "Kiểm tra đúng điều kiện từng loại giấy phép: CC0 tự do, BY-ND không sửa đổi, phim bản quyền không tự ý trích."
  }
];

window.FALLBACK_QUESTIONS = FALLBACK_QUESTIONS;
window.FALLBACK_TOPICS = FALLBACK_TOPICS;

const state = {
  student: null,
  avatar: '🦊',
  schoolLevel: 'thpt',
  topics: [],
  questions: [],
  progressMap: {},
  teacherResults: [],
  soundOn: true,
  activeTopic: null,
  activeQuestions: [],
  qIndex: 0,
  sessionScore: 0,
  combo: 0,
  answered: false,
  rpgMissions: {},
  useServer: true
};
window.state = state;

// Web Audio API + PCM WAV fallback (đảm bảo phát rõ âm thanh đúng/sai trên mọi trình duyệt)
let audioCtx = null;
const _wavCache = {};

function _buildToneWavUrl(type) {
  if (_wavCache[type]) return _wavCache[type];
  try {
    const sr = 22050;
    const isOk = type === 'correct';
    const notes = isOk
      ? [
          { f0: 523.25, f1: 523.25, t: 0.00, d: 0.12, amp: 0.42 },
          { f0: 659.25, f1: 659.25, t: 0.08, d: 0.13, amp: 0.44 },
          { f0: 783.99, f1: 783.99, t: 0.16, d: 0.15, amp: 0.46 },
          { f0: 1046.5, f1: 1046.5, t: 0.24, d: 0.28, amp: 0.50 }
        ]
      : [
          { f0: 310, f1: 230, t: 0.00, d: 0.18, amp: 0.44 },
          { f0: 225, f1: 150, t: 0.17, d: 0.28, amp: 0.46 }
        ];
    const totalSec = isOk ? 0.56 : 0.48;
    const numSamples = Math.floor(sr * totalSec);
    const buf = new ArrayBuffer(44 + numSamples * 2);
    const view = new DataView(buf);
    const ws = (off, s) => { for (let i = 0; i < s.length; i++) view.setUint8(off + i, s.charCodeAt(i)); };
    ws(0, 'RIFF'); view.setUint32(4, 36 + numSamples * 2, true); ws(8, 'WAVE');
    ws(12, 'fmt '); view.setUint32(16, 16, true); view.setUint16(20, 1, true);
    view.setUint16(22, 1, true); view.setUint32(24, sr, true); view.setUint32(28, sr * 2, true);
    view.setUint16(32, 2, true); view.setUint16(34, 16, true);
    ws(36, 'data'); view.setUint32(40, numSamples * 2, true);
    for (let i = 0; i < numSamples; i++) {
      const t = i / sr;
      let sample = 0;
      for (let k = 0; k < notes.length; k++) {
        const n = notes[k];
        if (t >= n.t && t < n.t + n.d) {
          const lt = t - n.t;
          const prog = lt / n.d;
          const freq = n.f0 + (n.f1 - n.f0) * prog;
          const env = Math.min(1, lt / 0.012) * Math.pow(1 - prog, isOk ? 1.5 : 1.1);
          const phase = 2 * Math.PI * freq * lt;
          const wave = isOk
            ? (0.72 * Math.sin(phase) + 0.28 * Math.sin(phase * 2))
            : (0.6 * Math.sin(phase) + 0.25 * Math.sin(phase * 2) + 0.15 * Math.sin(phase * 3));
          sample += wave * env * n.amp;
        }
      }
      sample = Math.max(-0.95, Math.min(0.95, sample));
      view.setInt16(44 + i * 2, Math.round(sample * 32767), true);
    }
    const blob = new Blob([buf], { type: 'audio/wav' });
    _wavCache[type] = URL.createObjectURL(blob);
    return _wavCache[type];
  } catch (e) {
    return null;
  }
}

function _playWavFallback(type) {
  try {
    const url = _buildToneWavUrl(type);
    if (!url) return;
    const a = new Audio(url);
    a.volume = 0.85;
    const p = a.play();
    if (p && typeof p.catch === 'function') p.catch(() => {});
  } catch (e) {}
}

function _unlockAudioCtx() {
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    if (!audioCtx) audioCtx = new AC();
    if (audioCtx.state === 'suspended') {
      const p = audioCtx.resume();
      if (p && typeof p.catch === 'function') p.catch(() => {});
    }
    return audioCtx;
  } catch (e) {
    return null;
  }
}

if (typeof document !== 'undefined') {
  const _primeAudio = () => { _unlockAudioCtx(); };
  document.addEventListener('pointerdown', _primeAudio, { passive: true, once: true });
  document.addEventListener('keydown', _primeAudio, { passive: true, once: true });
}

function _scheduleWebAudioTone(ctx, type) {
  const now = ctx.currentTime + 0.005;
  const master = ctx.createGain();
  master.gain.setValueAtTime(0.9, now);
  master.connect(ctx.destination);

  if (type === 'correct') {
    const notes = [
      { f: 523.25, t: 0.00, d: 0.13, vol: 0.30 },
      { f: 659.25, t: 0.08, d: 0.14, vol: 0.32 },
      { f: 783.99, t: 0.16, d: 0.16, vol: 0.34 },
      { f: 1046.5, t: 0.24, d: 0.30, vol: 0.38 }
    ];
    notes.forEach(n => {
      const osc = ctx.createOscillator();
      const harm = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      harm.type = 'sine';
      osc.frequency.setValueAtTime(n.f, now + n.t);
      harm.frequency.setValueAtTime(n.f * 2, now + n.t);
      gain.gain.setValueAtTime(0.001, now + n.t);
      gain.gain.linearRampToValueAtTime(n.vol, now + n.t + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.001, now + n.t + n.d);
      const hGain = ctx.createGain();
      hGain.gain.setValueAtTime(0.22, now + n.t);
      osc.connect(gain);
      harm.connect(hGain);
      hGain.connect(gain);
      gain.connect(master);
      osc.start(now + n.t);
      harm.start(now + n.t);
      osc.stop(now + n.t + n.d + 0.03);
      harm.stop(now + n.t + n.d + 0.03);
    });
  } else {
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(980, now);
    filter.connect(master);
    const steps = [
      { f0: 310, f1: 230, t: 0.00, d: 0.18, vol: 0.30 },
      { f0: 225, f1: 148, t: 0.17, d: 0.28, vol: 0.32 }
    ];
    steps.forEach(s => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(s.f0, now + s.t);
      osc.frequency.exponentialRampToValueAtTime(s.f1, now + s.t + s.d);
      gain.gain.setValueAtTime(0.001, now + s.t);
      gain.gain.linearRampToValueAtTime(s.vol, now + s.t + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.001, now + s.t + s.d);
      osc.connect(gain);
      gain.connect(filter);
      osc.start(now + s.t);
      osc.stop(now + s.t + s.d + 0.03);
    });
  }
}

function playTone(type) {
  if (!state.soundOn) return;
  const kind = type === 'correct' ? 'correct' : 'wrong';
  try {
    const ctx = _unlockAudioCtx();
    if (!ctx) {
      _playWavFallback(kind);
      return;
    }
    if (ctx.state === 'running') {
      _scheduleWebAudioTone(ctx, kind);
    } else if (typeof ctx.resume === 'function') {
      ctx.resume().then(() => {
        if (ctx.state === 'running') {
          _scheduleWebAudioTone(ctx, kind);
        } else {
          _playWavFallback(kind);
        }
      }).catch(() => {
        _playWavFallback(kind);
      });
    } else {
      _playWavFallback(kind);
    }
  } catch (e) {
    _playWavFallback(kind);
  }
}

let _appToastTimer = null;
function closeAppToast() {
  const el = document.getElementById('toast');
  if (el) el.classList.add('hidden');
  clearTimeout(_appToastTimer);
}
function showToast(msg, isError = false) {
  const el = document.getElementById('toast');
  if (!el) return;
  const err = isError === true || isError === 'error';
  const warn = isError === 'warning' || isError === 'warn';
  const tone = err ? 'is-err' : (warn ? 'is-warn' : 'is-ok');
  const title = err ? 'Thông báo lỗi' : (warn ? 'Lưu ý' : 'Thông báo');
  const duration = err ? 4400 : 3400;
  const iconSvg = err
    ? '<svg class="h-7 w-7" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>'
    : warn
      ? '<svg class="h-7 w-7" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>'
      : '<svg class="h-7 w-7" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>';
  const iconBg = err ? 'bg-rose-100 text-rose-600' : (warn ? 'bg-amber-100 text-amber-600' : 'bg-emerald-100 text-emerald-600');
  const btnBg = err ? 'bg-rose-600 hover:bg-rose-700' : (warn ? 'bg-amber-600 hover:bg-amber-700' : 'bg-indigo-600 hover:bg-indigo-700');

  el.className = `app-toast-overlay ${tone}`;
  el.innerHTML = `
    <div class="app-toast-card" role="dialog" aria-modal="false">
      <button type="button" id="app-toast-close" class="app-toast-close" aria-label="Đóng thông báo">✕</button>
      <div class="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl ${iconBg} shadow-inner">${iconSvg}</div>
      <h4 class="mt-3 text-base font-extrabold text-slate-900">${title}</h4>
      <p class="mt-1.5 text-sm font-semibold text-slate-600 leading-relaxed break-words">${escapeHtml(String(msg || ''))}</p>
      <div class="mt-4 flex justify-center">
        <button type="button" id="app-toast-ok" class="rounded-xl px-5 py-2 text-xs font-extrabold text-white shadow-sm transition ${btnBg}">Đã hiểu</button>
      </div>
      <div class="app-toast-bar" style="animation-duration:${duration}ms"></div>
    </div>
  `;
  el.querySelector('#app-toast-close')?.addEventListener('click', closeAppToast);
  el.querySelector('#app-toast-ok')?.addEventListener('click', closeAppToast);
  el.onclick = (e) => { if (e.target === el) closeAppToast(); };
  clearTimeout(_appToastTimer);
  _appToastTimer = setTimeout(closeAppToast, duration);
}
window.showToast = showToast;
window.closeAppToast = closeAppToast;

const LEVEL_FORM_HINTS = {
  tieuhoc: {
    nickPlaceholder: 'VD: MeoCon...',
    classPlaceholder: 'VD: 5A',
    nicks: ['MeoCon', 'ThoNgoc', 'GauBong', 'SocNho', 'ChimSe', 'CunCon', 'VitVang']
  },
  thcs: {
    nickPlaceholder: 'VD: CaoBac...',
    classPlaceholder: 'VD: 8A1',
    nicks: ['CaoBac', 'RongXanh', 'HiepSiSo', 'ThamTuMang', 'SoiTrang', 'BaoDen', 'PhuongHoang']
  },
  thpt: {
    nickPlaceholder: 'VD: CyberHero...',
    classPlaceholder: 'VD: 10A1',
    nicks: ['CyberHero', 'CoderX', 'ShieldPro', 'NetGuard', 'AlphaSec', 'TechNova', 'ByteMaster']
  }
};

function applyLevelTheme(level) {
  state.schoolLevel = level;
  document.body.classList.remove('theme-tieuhoc', 'theme-thcs', 'theme-thpt');
  document.body.classList.add(`theme-${level}`);
  const hints = LEVEL_FORM_HINTS[level] || LEVEL_FORM_HINTS.thcs;
  const nickInp = document.getElementById('input-nickname');
  const clsInp = document.getElementById('input-class');
  if (nickInp) nickInp.placeholder = hints.nickPlaceholder;
  if (clsInp) clsInp.placeholder = hints.classPlaceholder;
  try { localStorage.setItem('dca_school_level', level); } catch (e) {}
}

function escapeHtml(value) {
  return String(value == null ? '' : value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
    .replace(/`/g, '&#96;');
}
window.escapeHtml = escapeHtml;

function computeRating(pct) {
  const n = Number(pct);
  if (!Number.isFinite(n)) return 'Chưa làm bài';
  if (n >= 90) return 'Xuất sắc';
  if (n >= 75) return 'Tốt';
  if (n >= 50) return 'Đạt';
  return 'Cần cố gắng';
}
window.computeRating = computeRating;

function ratingBadgeHtml(rating) {
  const map = {
    'Xuất sắc': 'bg-emerald-100 text-emerald-800 border-emerald-200',
    'Tốt': 'bg-sky-100 text-sky-800 border-sky-200',
    'Đạt': 'bg-amber-100 text-amber-800 border-amber-200',
    'Cần cố gắng': 'bg-rose-100 text-rose-800 border-rose-200'
  };
  const cls = map[rating] || 'bg-slate-100 text-slate-600 border-slate-200';
  return `<span class="inline-block rounded-full border px-2 py-0.5 text-[10px] font-extrabold ${cls}">${escapeHtml(rating || 'Chưa làm bài')}</span>`;
}
window.ratingBadgeHtml = ratingBadgeHtml;

// Tra cứu trích dẫn chính xác từ "Cẩm nang Kết nối không tổn thương" (số trang in trên sách)
const HANDBOOK_REF_RULES = [
  {
    match: /otp|mã xác nhận|chuyển tiền|cọc|nạp tiền|apk/i,
    section: 'PHẦN 03 — NÚT 1: Dừng',
    page: 'Trang 45 (tr. 45 · PDF tr. 23)',
    quote: 'KHÔNG TRẢ LỜI thêm. KHÔNG GỬI hình ảnh hoặc video cá nhân. KHÔNG CUNG CẤP thông tin riêng tư. KHÔNG CHUYỂN TIỀN hoặc làm theo yêu cầu đáng ngờ.'
  },
  {
    match: /giả mạo|giả danh|faceb00k|thần tượng|ảnh đại diện|tên miền|link lạ|đường link|quảng cáo|virus|trúng thưởng|quà miễn phí|tặng .*xu/i,
    section: 'PHẦN 01 — Không phải ai trên mạng cũng giống những gì họ nói',
    page: 'Trang 15 (tr. 15 · PDF tr. 8)',
    quote: 'MỘT CÁI TÊN có thể là giả. MỘT BỨC ẢNH ĐẠI DIỆN có thể thuộc về người khác. Chậm lại, không cung cấp thông tin riêng tư, không gặp riêng và hãy nói với người bạn tin tưởng.'
  },
  {
    match: /dụ dỗ|làm quen|kết bạn|bí mật|hẹn .*gặp/i,
    section: 'PHẦN 01 — Dụ dỗ có thể bắt đầu từ một cuộc trò chuyện rất bình thường',
    page: 'Trang 17 (tr. 17 · PDF tr. 9)',
    quote: 'Sự quan tâm không nên đi kèm với bí mật và ép buộc. DỪNG CUỘC TRÒ CHUYỆN VÀ TÌM NGƯỜI LỚN ĐÁNG TIN CẬY.'
  },
  {
    match: /video call|deepfake/i,
    section: 'PHỤ LỤC — Khi tổn thương có thể bắt đầu từ một màn hình',
    page: 'Trang 83 (tr. 83 · PDF tr. 42)',
    quote: 'Deepfake có thể khiến hình ảnh, danh tính và quyền riêng tư của trẻ bị sử dụng để tạo ra nội dung giả nhưng gây tổn thương thật.'
  },
  {
    match: /người thân|bạn thân|bạn cùng lớp|người quen/i,
    section: 'PHẦN 01 — Xâm hại trực tuyến không chỉ là chuyện của “người lạ”',
    page: 'Trang 19 (tr. 19 · PDF tr. 10)',
    quote: 'Đừng đánh giá một hành vi chỉ dựa vào việc “tôi quen người đó”. Hãy tự hỏi: “Mình có đang cảm thấy không an toàn không?”'
  },
  {
    match: /địa chỉ|số điện thoại|đồng phục|thẻ học sinh|cccd|sinh trắc|dữ liệu|quyền riêng tư|check-in|vị trí|gps|dấu chân số|tên thật/i,
    section: 'PHẦN 01 — Riêng tư không phải là thứ để chia sẻ',
    page: 'Trang 25 (tr. 25 · PDF tr. 13)',
    quote: 'ẢNH CÁ NHÂN. TÊN, ĐỊA CHỈ, TRƯỜNG HỌC. SỐ ĐIỆN THOẠI, TÀI KHOẢN MẠNG XÃ HỘI. TIN NHẮN RIÊNG. Được gửi cho bạn không có nghĩa là bạn được tự do chia sẻ.'
  },
  {
    match: /ảnh chế|trêu chọc|ngoại hình|bắt nạt|nói xấu|xúc phạm|tẩy chay|bôi nhọ/i,
    section: 'PHẦN 01 — “Chỉ đùa thôi” không xóa được tổn thương',
    page: 'Trang 23 (tr. 23 · PDF tr. 12)',
    quote: 'Đừng bình luận hùa theo, đừng cười hưởng ứng, đừng chia sẻ. HÃY GIÚP MỌI NGƯỜI DỪNG LẠI HOẶC TÌM SỰ GIÚP ĐỠ CỦA NGƯỜI LỚN.'
  },
  {
    match: /bằng chứng|đe dọa|chụp màn hình/i,
    section: 'PHẦN 03 — NÚT 3: Lưu bằng chứng',
    page: 'Trang 49 (tr. 49 · PDF tr. 25)',
    quote: 'Những thông tin cần thiết để báo cáo hoặc nhờ người khác hỗ trợ: TÊN HOẶC TÀI KHOẢN, ĐƯỜNG DẪN, THỜI GIAN, TIN NHẮN, ẢNH CHỤP MÀN HÌNH.'
  },
  {
    match: /chia sẻ|lan truyền|tin đồn|video đánh nhau|nhạy cảm|cắt ghép|tranh luận|bình luận/i,
    section: 'PHẦN 03 — NÚT 2: Không lan truyền',
    page: 'Trang 47 (tr. 47 · PDF tr. 24)',
    quote: 'KHÔNG CHUYỂN TIẾP. KHÔNG ĐĂNG LẠI. KHÔNG GỬI VÀO NHÓM KHÁC. Bảo vệ người bị tổn thương, không bảo vệ việc lan truyền nội dung gây hại.'
  },
  {
    match: /báo cáo|khóa tài khoản|giải quyết|thầy cô|bố mẹ|cha mẹ|lắng nghe/i,
    section: 'PHẦN 03 — NÚT 4: Báo cáo & NÚT 5: Chia sẻ',
    page: 'Trang 51–53 (tr. 51–53 · PDF tr. 26–27)',
    quote: 'Báo cáo trên nền tảng, lưu lại thông tin cần thiết và TÌM NGƯỜI HỖ TRỢ (cha mẹ, thầy cô, người bạn tin tưởng). Tổng đài Bảo vệ trẻ em: 111 (tr. 73).'
  }
];

function getHandbookCitation(q) {
  if (!q) return null;
  const slug = q.topic_slug || '';
  const txt = `${q.question_text || ''} ${q.explanation || ''}`;

  // Technical password rules & copyright law are not covered in this child-safety handbook
  if (slug === 'copyright') {
    return {
      covered: false,
      note: 'Nội dung về bản quyền số / giấy phép mở / AI tạo sinh nằm ngoài phạm vi Cẩm nang “Kết nối không tổn thương” (chuyên về phòng chống xâm hại trực tuyến).'
    };
  }
  if (slug === 'password' && !/bí mật|người khác|bạn thân|bạn cùng lớp|chia sẻ|mượn|giữ kín/i.test(txt)) {
    return {
      covered: false,
      note: 'Quy tắc kỹ thuật đặt mật khẩu mạnh / 2FA nằm ngoài phạm vi Cẩm nang “Kết nối không tổn thương” (tài liệu tập trung vào an toàn tương tác và bảo vệ trẻ em trực tuyến).'
    };
  }

  for (const rule of HANDBOOK_REF_RULES) {
    if (rule.match.test(txt)) {
      return { covered: true, section: rule.section, page: rule.page, quote: rule.quote };
    }
  }

  if (slug === 'privacy') {
    return {
      covered: true,
      section: 'PHẦN 01 — Riêng tư không phải là thứ để chia sẻ',
      page: 'Trang 25 (tr. 25 · PDF tr. 13)',
      quote: 'Trước khi đăng, chụp lại hoặc chuyển tiếp thông tin: hãy hỏi “Mình có cần sự đồng ý không?”. Nếu không chắc, đừng chia sẻ.'
    };
  }
  if (slug === 'scam') {
    return {
      covered: true,
      section: 'PHẦN 03 — 5 Bước xử lý khi gặp vấn đề',
      page: 'Trang 55 (tr. 55 · PDF tr. 28)',
      quote: '1. Dừng → 2. Không lan truyền → 3. Lưu bằng chứng → 4. Báo cáo → 5. Chia sẻ với người lớn đáng tin.'
    };
  }
  if (slug === 'netiquette') {
    return {
      covered: true,
      section: 'PHẦN 04 — Trước khi bấm “đăng”, cho mình 5 giây',
      page: 'Trang 65 (tr. 65 · PDF tr. 33)',
      quote: '1. Mình có đang làm lộ điều riêng tư của ai không? 2. Người trong nội dung có đồng ý không? 3. Nếu nội dung này nói về mình, mình có muốn nó được chia sẻ không?'
    };
  }
  if (slug === 'password') {
    return {
      covered: true,
      section: 'PHẦN 01 — Riêng tư không phải là thứ để chia sẻ',
      page: 'Trang 25 (tr. 25 · PDF tr. 13)',
      quote: 'Những thông tin cá nhân/tài khoản có thể giúp người khác xâm phạm bạn — chúng cần được tôn trọng và bảo vệ.'
    };
  }
  return null;
}
window.getHandbookCitation = getHandbookCitation;

const HANDBOOK_EXTRA_NOTES = [
  { match: /NÚT 1/i, note: 'Khi gặp dấu hiệu đáng ngờ (đòi OTP, chuyển tiền, cài file lạ, yêu cầu gửi ảnh/video riêng tư), bước đầu tiên luôn là dừng lại ngay trước khi phản hồi.' },
  { match: /Không phải ai trên mạng/i, note: 'Luôn chậm lại để kiểm chứng danh tính tài khoản, không tin ngay vào ảnh đại diện hay tên gọi quen mắt.' },
  { match: /Dụ dỗ/i, note: 'Không giữ bí mật những cuộc trò chuyện khiến em bối rối hoặc bị ép buộc. Hãy chia sẻ với cha mẹ, thầy cô hoặc người lớn đáng tin.' },
  { match: /Deepfake/i, note: 'Hình ảnh, giọng nói và video call đều có thể bị cắt ghép hoặc giả mạo. Cần kiểm chứng qua kênh liên lạc khác trước khi tin hoặc làm theo.' },
  { match: /người lạ/i, note: 'Hãy lắng nghe cảm giác an toàn của bản thân bất kể người nhắn tin là người lạ hay người quen ngoài đời.' },
  { match: /Riêng tư/i, note: 'Thông tin cá nhân, địa chỉ, trường học, số điện thoại, tài khoản và tin nhắn riêng cần được bảo vệ và không chia sẻ tùy tiện.' },
  { match: /Chỉ đùa thôi/i, note: 'Đùa giỡn làm người khác tổn thương vẫn là hành vi gây hại trên mạng. Không hùa theo, không lan truyền và hãy nhờ người lớn hỗ trợ.' },
  { match: /NÚT 3/i, note: 'Lưu lại đầy đủ tên tài khoản, đường dẫn, thời gian, tin nhắn và ảnh chụp màn hình trước khi chặn hoặc báo cáo.' },
  { match: /NÚT 2/i, note: 'Dừng chuỗi lan truyền nội dung nhạy cảm hoặc bạo lực bằng cách không chuyển tiếp, không đăng lại và không gửi vào nhóm khác.' },
  { match: /NÚT 4/i, note: 'Sử dụng công cụ báo cáo của nền tảng và liên hệ người lớn đáng tin cậy; khi cần hỗ trợ khẩn cấp có thể gọi Tổng đài Bảo vệ trẻ em 111 (tr. 73).' },
  { match: /5 Bước/i, note: 'Quy trình chuẩn trong Cẩm nang: Dừng → Không lan truyền → Lưu bằng chứng → Báo cáo → Chia sẻ với người lớn đáng tin.' },
  { match: /5 giây/i, note: 'Dừng 5 giây tự kiểm tra trước khi đăng tải hoặc bình luận để không vô tình làm lộ thông tin riêng tư hay gây tổn thương cho người khác.' }
];

function getHandbookExtraNote(section) {
  const hit = HANDBOOK_EXTRA_NOTES.find((item) => item.match.test(section || ''));
  return hit ? hit.note : 'Đọc kỹ đoạn trích gốc trong Cẩm nang “Kết nối không tổn thương” để áp dụng đúng khi gặp tình huống tương tự trên mạng.';
}

window.__hbRefStore = window.__hbRefStore || [];

function toggleQuoteHighlight(el, forceOn) {
  if (!el) return;
  const active = typeof forceOn === 'boolean' ? forceOn : !el.dataset.highlighted;
  if (active) {
    el.dataset.highlighted = '1';
    el.className = 'hb-quote-text mt-1 inline-block cursor-pointer rounded-md bg-amber-200 px-1.5 py-0.5 font-extrabold not-italic text-slate-950 ring-1 ring-amber-400 transition';
  } else {
    delete el.dataset.highlighted;
    el.className = 'hb-quote-text mt-1 inline-block cursor-pointer rounded-md px-0.5 italic text-slate-700 hover:bg-amber-100/70 transition';
  }
}

function ensureHandbookRefModal() {
  let modal = document.getElementById('handbook-ref-modal');
  if (modal) return modal;
  modal = document.createElement('div');
  modal.id = 'handbook-ref-modal';
  modal.className = 'fixed inset-0 z-[120] hidden items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs';
  modal.setAttribute('role', 'dialog');
  modal.setAttribute('aria-modal', 'true');
  modal.setAttribute('aria-labelledby', 'hb-modal-title');
  modal.innerHTML = `
    <div class="relative w-full max-w-xl rounded-3xl border border-indigo-200 bg-white shadow-2xl overflow-hidden">
      <div class="brand-gradient px-5 py-4 text-white flex items-start justify-between gap-3">
        <div>
          <div class="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wide text-white/85">${(window.QuestionVisuals?.icons.book) || ''}<span>Cẩm nang “Kết nối không tổn thương”</span></div>
          <h3 id="hb-modal-title" class="text-base font-extrabold leading-snug mt-0.5"></h3>
          <div id="hb-modal-page" class="text-xs font-semibold text-white/90 mt-1"></div>
        </div>
        <button type="button" id="hb-modal-close" aria-label="Đóng" class="shrink-0 rounded-full bg-white/20 hover:bg-white/30 px-2.5 py-1 text-sm font-extrabold text-white transition">✕</button>
      </div>
      <div class="p-5 space-y-4 max-h-[75vh] overflow-y-auto">
        <div class="rounded-2xl border border-indigo-100 bg-indigo-50/70 p-4 space-y-2.5">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <span class="text-xs font-extrabold uppercase tracking-wide text-indigo-800">Nội dung trích từ Cẩm nang</span>
            <button type="button" id="hb-modal-highlight-btn" class="inline-flex items-center gap-1 rounded-full border border-amber-300 bg-amber-100 px-3 py-1 text-[11px] font-extrabold text-amber-900 hover:bg-amber-200 transition">${(window.QuestionVisuals?.icons.sparkles) || ''}<span>Đang tô đậm câu trả lời</span></button>
          </div>
          <p class="text-sm leading-relaxed text-slate-800">
            <mark id="hb-modal-quote" class="cursor-pointer rounded-md bg-amber-200 px-1.5 py-0.5 font-extrabold text-slate-950 ring-1 ring-amber-400 transition"></mark>
          </p>
        </div>
        <div class="rounded-2xl border border-slate-200 bg-slate-50 p-3.5 text-xs leading-relaxed text-slate-700">
          <div class="inline-flex items-center gap-1 font-extrabold text-slate-900 mb-1">${(window.QuestionVisuals?.icons.bulb) || ''}<span>Ghi nhớ nhanh</span></div>
          <div id="hb-modal-note"></div>
        </div>
        <div id="hb-modal-answer-wrap" class="hidden rounded-2xl border border-emerald-200 bg-emerald-50 p-3.5 text-xs leading-relaxed text-emerald-950">
          <div class="inline-flex items-center gap-1 font-extrabold text-emerald-800 mb-1">${(window.QuestionVisuals?.icons.check) || ''}<span>Đáp án đúng của câu hỏi</span></div>
          <div id="hb-modal-answer" class="font-bold"></div>
        </div>
        <div class="flex flex-wrap items-center justify-between gap-2 pt-1">
          <button type="button" id="hb-modal-open-tab" class="inline-flex items-center gap-1 rounded-xl border border-indigo-200 bg-indigo-50 px-4 py-2 text-xs font-extrabold text-indigo-800 hover:bg-indigo-100 transition">${(window.QuestionVisuals?.icons.book) || ''}<span>Mở mục Cẩm nang</span></button>
          <button type="button" id="hb-modal-done" class="brand-gradient rounded-xl px-5 py-2 text-xs font-extrabold text-white shadow-sm">Đã hiểu & quay lại câu hỏi</button>
        </div>
      </div>
    </div>
  `;
  document.body.appendChild(modal);

  const closeModal = () => {
    modal.classList.add('hidden');
    modal.classList.remove('flex');
  };
  modal.querySelector('#hb-modal-close').addEventListener('click', closeModal);
  modal.querySelector('#hb-modal-done').addEventListener('click', closeModal);
  modal.addEventListener('click', (e) => {
    if (e.target === modal) closeModal();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !modal.classList.contains('hidden')) closeModal();
  });

  const setModalHighlight = (on) => {
    const qEl = modal.querySelector('#hb-modal-quote');
    const btn = modal.querySelector('#hb-modal-highlight-btn');
    if (on) {
      qEl.dataset.highlighted = '1';
      qEl.className = 'cursor-pointer rounded-md bg-amber-200 px-1.5 py-0.5 font-extrabold text-slate-950 ring-1 ring-amber-400 transition';
      btn.innerHTML = `${(window.QuestionVisuals?.icons.sparkles) || ''}<span>Đang tô đậm câu trả lời</span>`;
      btn.className = 'inline-flex items-center gap-1 rounded-full border border-amber-300 bg-amber-100 px-3 py-1 text-[11px] font-extrabold text-amber-900 hover:bg-amber-200 transition';
    } else {
      delete qEl.dataset.highlighted;
      qEl.className = 'cursor-pointer rounded-md bg-transparent px-0.5 font-normal text-slate-800 hover:bg-amber-100/70 transition';
      btn.innerHTML = `${(window.QuestionVisuals?.icons.sparkles) || ''}<span>Tô đậm câu trả lời</span>`;
      btn.className = 'inline-flex items-center gap-1 rounded-full border border-slate-300 bg-white px-3 py-1 text-[11px] font-bold text-slate-700 hover:bg-amber-50 transition';
    }
  };
  modal._setModalHighlight = setModalHighlight;
  modal.querySelector('#hb-modal-highlight-btn').addEventListener('click', () => {
    const qEl = modal.querySelector('#hb-modal-quote');
    setModalHighlight(!qEl.dataset.highlighted);
  });
  modal.querySelector('#hb-modal-quote').addEventListener('click', () => {
    const qEl = modal.querySelector('#hb-modal-quote');
    setModalHighlight(!qEl.dataset.highlighted);
  });
  modal.querySelector('#hb-modal-open-tab').addEventListener('click', () => {
    const pdfPage = modal._currentPdfPage || 1;
    const quote = modal._currentQuote || '';
    closeModal();
    if (typeof window.jumpToHandbookPage === 'function') {
      window.jumpToHandbookPage(pdfPage, quote);
    } else {
      const tabBtn = document.querySelector('.nav-btn[data-tab="handbook"]');
      if (tabBtn) tabBtn.click();
    }
  });
  return modal;
}

function openHandbookRefModal(refId) {
  const item = window.__hbRefStore[Number(refId)];
  if (!item || !item.ref || !item.ref.covered) return;
  const modal = ensureHandbookRefModal();
  modal.querySelector('#hb-modal-title').textContent = item.ref.section;
  modal.querySelector('#hb-modal-page').textContent = item.ref.page;
  modal.querySelector('#hb-modal-quote').textContent = `“${item.ref.quote}”`;
  modal.querySelector('#hb-modal-note').textContent = getHandbookExtraNote(item.ref.section);
  const ansWrap = modal.querySelector('#hb-modal-answer-wrap');
  if (item.correctText) {
    modal.querySelector('#hb-modal-answer').textContent = item.correctText;
    ansWrap.classList.remove('hidden');
  } else {
    ansWrap.classList.add('hidden');
  }
  const pdfMatch = String(item.ref.page || '').match(/PDF tr\.\s*(\d+)/i);
  modal._currentPdfPage = pdfMatch ? Number(pdfMatch[1]) : 1;
  modal._currentQuote = item.ref.quote || '';
  modal._setModalHighlight(true);
  modal.classList.remove('hidden');
  modal.classList.add('flex');
}
window.openHandbookRefModal = openHandbookRefModal;

if (!window.__hbDelegationBound) {
  window.__hbDelegationBound = true;
  document.addEventListener('click', (e) => {
    const openBtn = e.target.closest('[data-hb-open]');
    if (openBtn) {
      const refId = openBtn.getAttribute('data-hb-open');
      const card = openBtn.closest('.hb-cite-card');
      const quoteEl = card ? card.querySelector('.hb-quote-text') : null;
      if (quoteEl) toggleQuoteHighlight(quoteEl, true);
      openHandbookRefModal(refId);
      return;
    }
    const quoteEl = e.target.closest('[data-hb-quote-toggle]');
    if (quoteEl) {
      toggleQuoteHighlight(quoteEl);
    }
  });
}

function renderHandbookCitationHtml(q) {
  const ref = getHandbookCitation(q);
  const ic = window.QuestionVisuals ? window.QuestionVisuals.icons : {};
  if (!ref) return '';
  if (!ref.covered) {
    return `<div class="mt-2.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-[11px] text-slate-600">
      <strong class="inline-flex items-center gap-1 text-slate-700">${ic.book || ''}<span>Nguồn tham khảo:</span></strong> ${escapeHtml(ref.note)}
    </div>`;
  }
  let correctText = '';
  try {
    const opts = typeof q.options === 'string' ? JSON.parse(q.options) : (q.options || []);
    if (Array.isArray(opts) && opts[Number(q.correct_index)]) {
      correctText = `${String.fromCharCode(65 + Number(q.correct_index))}. ${opts[Number(q.correct_index)]}`;
    } else if (q.option_a !== undefined) {
      const arr = [q.option_a, q.option_b, q.option_c, q.option_d];
      const idx = Number(q.correct_index);
      if (arr[idx]) correctText = `${String.fromCharCode(65 + idx)}. ${arr[idx]}`;
    }
  } catch (_) {}
  const refId = window.__hbRefStore.push({ ref, correctText }) - 1;
  return `<div class="hb-cite-card mt-2.5 rounded-xl border border-indigo-200 bg-indigo-50/80 px-3 py-2.5 text-[11px] leading-relaxed text-indigo-950">
    <div class="flex flex-wrap items-center justify-between gap-2">
      <div class="inline-flex items-center gap-1 font-extrabold text-indigo-800">${ic.book || ''}<span>Cẩm nang “Kết nối không tổn thương” — ${escapeHtml(ref.page)}</span></div>
      <button type="button" data-hb-open="${refId}" class="inline-flex items-center gap-1 rounded-full bg-indigo-600 px-2.5 py-1 text-[10px] font-extrabold text-white shadow-xs hover:bg-indigo-700 active:scale-[0.98] transition">
        Xem nội dung cẩm nang
      </button>
    </div>
    <div class="font-bold text-slate-700 mt-0.5">${escapeHtml(ref.section)}</div>
    <div data-hb-quote-toggle="1" title="Bấm để tô đậm câu trích trả lời" class="hb-quote-text mt-1 inline-block cursor-pointer rounded-md px-0.5 italic text-slate-700 hover:bg-amber-100/70 transition">“${escapeHtml(ref.quote)}”</div>
  </div>`;
}
window.renderHandbookCitationHtml = renderHandbookCitationHtml;

function getTeacherToken() {
  try { return sessionStorage.getItem('dca_teacher_token') || ''; } catch (e) { return ''; }
}
function getTeacherUsername() {
  try { return sessionStorage.getItem('dca_teacher_username') || ''; } catch (e) { return ''; }
}
function clearTeacherSession() {
  try {
    sessionStorage.removeItem('dca_teacher_token');
    sessionStorage.removeItem('dca_teacher_username');
  } catch (e) {}
}
function getStudentToken() {
  try {
    return sessionStorage.getItem('dca_student_token') || localStorage.getItem('dca_student_token') || '';
  } catch (e) { return ''; }
}
function setStudentToken(token) {
  try {
    if (token) {
      sessionStorage.setItem('dca_student_token', token);
      localStorage.setItem('dca_student_token', token);
    } else {
      sessionStorage.removeItem('dca_student_token');
      localStorage.removeItem('dca_student_token');
    }
  } catch (e) {}
}
window.getTeacherToken = getTeacherToken;
window.getStudentToken = getStudentToken;
window.setStudentToken = setStudentToken;

function isStudentProtectedRoute(url) {
  return /^\/api\/(progress|answers|minigame\/|rpg\/)/.test(String(url || ''));
}

async function apiFetch(url, options = {}) {
  const headers = { 'Content-Type': 'application/json', ...(options.headers || {}) };
  if (!headers.Authorization) {
    const token = isStudentProtectedRoute(url) ? getStudentToken() : getTeacherToken();
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }
  }
  const res = await fetch(url, { ...options, headers });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: 'Lỗi máy chủ' }));
    const errorObj = new Error(err.error || 'Lỗi máy chủ');
    errorObj.status = res.status;
    throw errorObj;
  }
  return res.json();
}

function logAnswer(questionId, topicSlug, isCorrect) {
  if (!state.useServer || !state.student?.id || !questionId) return;
  apiFetch('/api/answers', {
    method: 'POST',
    body: JSON.stringify({
      student_id: state.student.id,
      question_id: Number(questionId),
      topic_slug: topicSlug || '',
      is_correct: !!isCorrect
    })
  }).catch(() => {});
}

let initDataPromise = null;
function ensureInitialDataReady() {
  if (!initDataPromise) initDataPromise = loadInitialData();
  return initDataPromise;
}
window.ensureInitialDataReady = ensureInitialDataReady;

async function loadInitialData() {
  try {
    state.topics = await apiFetch('/api/topics');
    state.questions = await apiFetch('/api/questions');
    state.useServer = true;
    state.teacherResults = await apiFetch('/api/leaderboard').catch(() => []);
    renderRealUserStats();
  } catch (e) {
    state.useServer = false;
    state.topics = FALLBACK_TOPICS;
    let customQs = [];
    let deletedIds = [];
    try { customQs = JSON.parse(localStorage.getItem('dca_custom_questions_v1') || '[]'); } catch (err) {}
    try { deletedIds = JSON.parse(localStorage.getItem('dca_deleted_questions_v1') || '[]'); } catch (err) {}
    const delSet = new Set(Array.isArray(deletedIds) ? deletedIds.map(Number) : []);
    state.questions = [...FALLBACK_QUESTIONS, ...(Array.isArray(customQs) ? customQs : [])].filter(q => !delSet.has(Number(q.id)));
    syncOfflineTeacherResults();
  }
}


function syncOfflineTeacherResults() {
  if (state.useServer) return;
  const rows = [];
  if (state.student && state.student.nickname) {
    const scores = {};
    let mCount = 0;
    (state.topics || []).forEach(t => {
      const qScore = Number(state.progressMap[t.slug]?.best_score || 0);
      const rVals = Object.values(state.rpgMissions[t.slug] || {});
      mCount += rVals.length;
      const rScore = rVals.reduce((s, v) => s + Number(v || 0), 0);
      if (qScore > 0 || rScore > 0) scores[t.slug] = Math.max(qScore, rScore);
    });
    rows.push({
      nickname: state.student.nickname,
      school_level: state.student.school_level || 'thcs',
      class_name: (state.student.class_name || '').toUpperCase(),
      avatar: state.student.avatar || '🦊',
      xp: Number(state.student.xp || 0),
      coins: Number(state.student.coins || 0),
      completed_missions_count: mCount,
      badges: Array.isArray(state.student.badges) ? state.student.badges : ['Tân binh số'],
      scores
    });
  }
  try {
    const roomMap = JSON.parse(localStorage.getItem('dca_room_results_v1') || '{}');
    const clsList = JSON.parse(localStorage.getItem('dca_classes_v1') || '[]');
    Object.entries(roomMap).forEach(([code, entries]) => {
      if (!Array.isArray(entries)) return;
      const clsObj = Array.isArray(clsList) ? clsList.find(c => (c.invite_code || '').toUpperCase() === code.toUpperCase()) : null;
      const clsName = (clsObj?.class_name || code).toUpperCase();
      const lvl = clsObj?.school_level === 'sinhvien' ? 'thpt' : (clsObj?.school_level || 'thcs');
      entries.forEach(entry => {
        const scores = {};
        Object.entries(entry.topicStats || {}).forEach(([slug, st]) => { scores[slug] = (st.c || 0) * 10; });
        const row = {
          nickname: entry.nickname,
          school_level: lvl,
          class_name: clsName,
          avatar: entry.avatar || '🦊',
          xp: entry.xp || 0,
          coins: Math.round((entry.xp || 0) / 2),
          completed_missions_count: Object.keys(scores).length * 4,
          badges: ['Công dân số'],
          scores
        };
        const idx = rows.findIndex(r => r.nickname.toLowerCase() === row.nickname.toLowerCase() && (r.class_name || '').toUpperCase() === clsName);
        if (idx >= 0) rows[idx] = row;
        else rows.unshift(row);
      });
    });
  } catch (err) {}
  rows.sort((a, b) => (b.xp || 0) - (a.xp || 0));
  state.teacherResults = rows;
  renderRealUserStats();
}
window.syncOfflineTeacherResults = syncOfflineTeacherResults;

function renderRealUserStats() {
  const usersEl = document.getElementById('stat-real-users');
  const clsEl = document.getElementById('stat-real-classes');
  const xpEl = document.getElementById('stat-real-xp');
  const creEl = document.getElementById('stat-real-creations');
  const srcEl = document.getElementById('real-stats-source');
  if (!usersEl) return;

  const list = Array.isArray(state.teacherResults) ? state.teacherResults : [];
  const totalXp = list.reduce((s, r) => s + Number(r.xp || 0), 0);

  let clsCount = 0;
  if (typeof window.__dhClassesCount === 'number') {
    clsCount = window.__dhClassesCount;
  } else {
    try {
      const clsArr = JSON.parse(localStorage.getItem('dca_classes_v1') || '[]');
      if (Array.isArray(clsArr)) clsCount = clsArr.length;
    } catch (e) {}
  }

  let creCount = 0;
  try {
    const creArr = JSON.parse(localStorage.getItem('dh_social_creations') || '[]');
    if (Array.isArray(creArr)) creCount = creArr.length;
  } catch (e) {}

  usersEl.textContent = String(list.length);
  if (clsEl) clsEl.textContent = String(clsCount);
  if (xpEl) xpEl.textContent = String(totalXp);
  if (creEl) creEl.textContent = String(creCount);
  if (srcEl) srcEl.textContent = state.useServer ? '🟢 Đồng bộ từ Máy chủ' : '🟢 Dữ liệu thật trên thiết bị';
}
window.renderRealUserStats = renderRealUserStats;


function switchTab(tab) {
  let activeRole = '';
  try { activeRole = sessionStorage.getItem('dca_active_role') || localStorage.getItem('dca_active_role') || ''; } catch (_) {}
  if (activeRole === 'teacher' && tab !== 'teacher') {
    tab = 'teacher';
  } else if (activeRole !== 'teacher' && tab === 'teacher') {
    if (typeof window.openRoleGate === 'function') window.openRoleGate('teacher');
    return;
  }
  if (tab !== 'world' && typeof window.stopPasswordForestLoops === 'function') {
    window.stopPasswordForestLoops();
  }
  document.querySelectorAll('.tab-panel').forEach(p => p.classList.add('hidden'));
  const panel = document.getElementById(`tab-${tab}`);
  if (panel) panel.classList.remove('hidden');

  document.querySelectorAll('.nav-btn').forEach(btn => {
    const active = btn.dataset.tab === tab;
    btn.className = active
      ? 'nav-btn rounded-full px-2.5 py-1.5 text-xs font-bold transition sm:px-3 bg-white text-pink-700 shadow'
      : 'nav-btn rounded-full px-2.5 py-1.5 text-xs font-bold text-white/95 transition hover:bg-white/20 sm:px-3';
  });

  if (tab === 'home') renderRealUserStats();
  if (tab === 'world') renderWorldMap();
  if (tab === 'lab' && typeof window.renderSafetyLabPage === 'function') window.renderSafetyLabPage();
  if (tab === 'leaderboard') {
    startLiveLeaderboard();
  } else {
    stopLiveLeaderboard();
  }
  if (tab === 'teacher') { if (typeof window.renderTeacherPortal === 'function') window.renderTeacherPortal(); else renderTeacher(); }
  if (tab === 'handbook' && typeof window.renderHandbookPage === 'function') window.renderHandbookPage();
  if (tab === 'articles' && typeof window.renderArticlesPage === 'function') window.renderArticlesPage();
  if (tab === 'materials' && typeof window.renderStudentMaterialsPage === 'function') window.renderStudentMaterialsPage();
  if (tab === 'classroom' && typeof window.renderClassroomPage === 'function') window.renderClassroomPage();
  if (tab === 'studio' && typeof window.renderCreativeStudio === 'function') window.renderCreativeStudio();
  const scrollWrap = document.getElementById('app-scroll-wrap');
  if (scrollWrap) scrollWrap.scrollTop = 0;
  try { window.scrollTo({ top: 0, left: 0, behavior: 'instant' }); } catch (_) { window.scrollTo(0, 0); }
  if (document.documentElement) document.documentElement.scrollTop = 0;
  if (document.body) document.body.scrollTop = 0;
}

function ensureGuestStudent() {
  if (state.student) return;
  const lvl = state.schoolLevel || 'thcs';
  const nick = 'AnhHungSo';
  const cls = 'TUDO';
  const key = `${nick.toLowerCase()}__${lvl}__${cls}`;
  let store = {};
  try { store = JSON.parse(localStorage.getItem('dca_rpg_profiles_v1') || '{}'); } catch (e) {}
  if (store[key]) {
    state.student = store[key].student;
    state.progressMap = store[key].progressMap || {};
    state.rpgMissions = store[key].rpgMissions || {};
  } else {
    state.student = {
      nickname: nick,
      school_level: lvl,
      class_name: cls,
      avatar: state.avatar || '🦊',
      xp: 0,
      coins: 0,
      cosmetics: [],
      equipped_cosmetic: '',
      achievements: [],
      badges: ['Tân binh số']
    };
    state.progressMap = {};
    state.rpgMissions = {};
  }
  const hdrAv = document.getElementById('header-avatar');
  const hdrNick = document.getElementById('header-nick');
  const hdrXp = document.getElementById('header-xp');
  const hdrPlayer = document.getElementById('header-player');
  if (hdrAv) hdrAv.textContent = state.student.avatar;
  if (hdrNick) hdrNick.textContent = state.student.nickname;
  if (hdrXp) hdrXp.textContent = `${state.student.xp || 0} XP`;
  if (hdrPlayer) { hdrPlayer.classList.remove('hidden'); hdrPlayer.classList.add('flex'); }
}

function renderWorldMap() {
  const displayStu = state.student || {
    nickname: 'Chưa chọn vai trò',
    school_level: state.schoolLevel || 'thcs',
    class_name: '',
    avatar: state.avatar || '🦊',
    xp: 0,
    badges: ['Tân binh số']
  };

  const needLogin = document.getElementById('world-need-login');
  if (needLogin) needLogin.classList.add('hidden');
  const quizView = document.getElementById('quiz-view');
  if (quizView) quizView.classList.add('hidden');
  const worldView = document.getElementById('world-map-view');
  if (worldView) worldView.classList.remove('hidden');

  const elAv = document.getElementById('map-avatar');
  if (elAv) elAv.innerHTML = typeof window.renderAvatarHtml === 'function' ? window.renderAvatarHtml(displayStu.avatar, 44) : displayStu.avatar;
  const elLvl = document.getElementById('map-level-badge');
  if (elLvl) elLvl.textContent = LEVEL_LABELS[displayStu.school_level] || 'THCS';
  const elCls = document.getElementById('map-class-badge');
  if (elCls) elCls.textContent = displayStu.class_name ? `Lớp ${displayStu.class_name}` : 'Chưa chọn vai trò';
  const elXp = document.getElementById('map-xp');
  if (elXp) elXp.textContent = `${displayStu.xp || 0} XP`;

  const badges = Array.isArray(displayStu.badges) ? displayStu.badges : JSON.parse(displayStu.badges || '["Tân binh số"]');
  const elBCnt = document.getElementById('map-badges-count');
  if (elBCnt) elBCnt.textContent = badges.length;
  const elBList = document.getElementById('map-badges-list');
  if (elBList) {
    elBList.innerHTML = badges
      .map(b => `<span class="rounded-full bg-purple-100 px-2.5 py-0.5 text-[11px] font-bold text-purple-800">🏅 ${b}</span>`)
      .join('');
  }

  if (typeof window.renderRpgMapEnhancements === 'function') {
    window.renderRpgMapEnhancements();
  }
}

function sortAndShuffleQuestions(list, limit = 4) {
  const rank = (diff) => {
    const s = String(diff || '').toLowerCase();
    if (s.includes('cơ bản') || s.includes('dễ') || s.includes('biết')) return 0;
    if (s.includes('trung bình') || s.includes('hiểu')) return 1;
    if (s.includes('nâng cao') || s.includes('khó') || s.includes('vận dụng') || s.includes('thử thách')) return 2;
    return 1;
  };
  const sorted = (Array.isArray(list) ? list : [])
    .slice()
    .sort((a, b) => rank(a.difficulty) - rank(b.difficulty));
  const picked = typeof limit === 'number' && limit > 0 ? sorted.slice(0, limit) : sorted;

  return picked.map(q => {
    const opts = [
      { text: q.option_a, origIdx: 0 },
      { text: q.option_b, origIdx: 1 },
      { text: q.option_c, origIdx: 2 },
      { text: q.option_d, origIdx: 3 },
    ].filter(o => String(o.text ?? '').trim().length > 0);
    for (let i = opts.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [opts[i], opts[j]] = [opts[j], opts[i]];
    }
    const origCorrect = Number(q.correct_index) || 0;
    const newCorrect = opts.findIndex(o => o.origIdx === origCorrect);
    return {
      ...q,
      option_a: opts[0]?.text || '',
      option_b: opts[1]?.text || '',
      option_c: opts[2]?.text || '',
      option_d: opts[3]?.text || '',
      correct_index: newCorrect >= 0 ? newCorrect : 0,
    };
  });
}

const MAP_SLUG_TO_REGION = {
  password: { id: 1, label: 'Vùng 1: Pháo Đài Mật Khẩu' },
  scam: { id: 2, label: 'Vùng 2: Chợ Tin Giả' },
  privacy: { id: 3, label: 'Vùng 3: Kho Lưu Trữ Cá Nhân' },
  netiquette: { id: 4, label: 'Vùng 4: Quảng Trường Giao Tiếp' },
  copyright: { id: 5, label: 'Vùng 5: Thư Viện Sáng Tạo' },
};
const MAP_REGION_ID_TO_SLUG = { 1: 'password', 2: 'scam', 3: 'privacy', 4: 'netiquette', 5: 'copyright' };

function mapSchoolLevelToGameLevel() {
  const locked = window.__LOCKED_SCHOOL_LEVEL__ || state.homeLevel || 'secondary';
  if (locked === 'primary' || locked === 'tieuhoc') return 'tieuhoc';
  if (locked === 'high' || locked === 'thpt') return 'thpt';
  return 'thcs';
}

function closeMapAdventureGame() {
  if (document.fullscreenElement) {
    document.exitFullscreen?.().catch(() => {});
  }
  document.body.classList.remove('has-quiz-fs');
  const quizView = document.getElementById('quiz-view');
  const worldView = document.getElementById('world-map-view');
  if (quizView) {
    quizView.classList.remove('quiz-fs-overlay');
    quizView.innerHTML = '';
    quizView.classList.add('hidden');
  }
  if (worldView) worldView.classList.remove('hidden');
  if (typeof renderWorldMap === 'function') renderWorldMap();
}
window.closeMapAdventureGame = closeMapAdventureGame;

function launchMapRegionIframe(slug, overrideLevel) {
  if (typeof window.hasConfirmedRoleForPlay === 'function' && !window.hasConfirmedRoleForPlay()) {
    window.requireRoleBeforePlay(
      () => launchMapRegionIframe(slug, overrideLevel),
      'Học sinh bắt buộc chọn vai trò và nhập lớp trước khi vào làm bài trên Bản đồ 5 Vùng!'
    );
    return;
  }
  const meta = MAP_SLUG_TO_REGION[slug] || MAP_SLUG_TO_REGION.password;
  const levelId = overrideLevel || mapSchoolLevelToGameLevel();
  const nick = (state.student && state.student.nickname) ? state.student.nickname : 'AnhHungSo';
  const cls = (state.student && state.student.class_name) ? state.student.class_name : '';
  const lockedLv = window.__LOCKED_SCHOOL_LEVEL__;
  const lockedGameLv = lockedLv === 'primary' ? 'tieuhoc' : (lockedLv === 'high' ? 'thpt' : (lockedLv === 'secondary' ? 'thcs' : null));

  const worldView = document.getElementById('world-map-view');
  const quizView = document.getElementById('quiz-view');
  if (worldView) worldView.classList.add('hidden');
  if (!quizView) return;
  quizView.classList.remove('hidden');

  const qv = window.QuestionVisuals;
  const regionIcon = (qv && qv.topics[slug]) ? qv.topics[slug].icon : '';
  const lockIcon = (qv && qv.icons.lock) ? qv.icons.lock : '';
  const levelPills = [
    { id: 'tieuhoc', name: 'Tiểu học' },
    { id: 'thcs', name: 'THCS' },
    { id: 'thpt', name: 'THPT' },
  ].map(lv => {
    const isActive = lv.id === levelId;
    const isDisabled = lockedGameLv && lockedGameLv !== lv.id;
    return `<button type="button" ${isDisabled ? 'disabled' : `onclick="launchMapRegionIframe('${slug}','${lv.id}')"`} class="inline-flex items-center gap-1 rounded-xl px-3 py-1.5 text-xs font-extrabold transition ${isActive ? 'bg-blue-600 text-white shadow-sm' : (isDisabled ? 'bg-slate-100 text-slate-400 cursor-not-allowed' : 'bg-slate-100 text-slate-700 hover:bg-blue-50 hover:text-blue-700')}"><span>${lv.name}</span>${isDisabled ? lockIcon : ''}</button>`;
  }).join('');

  quizView.innerHTML = `
    <div class="space-y-3">
      <div class="glass-card flex flex-wrap items-center justify-between gap-2.5 rounded-2xl px-3.5 py-2.5 sm:px-4 sm:py-3">
        <div class="flex items-center gap-2.5 min-w-0">
          <button type="button" onclick="closeMapAdventureGame()" class="shrink-0 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-extrabold text-slate-700 hover:bg-slate-50 transition">← Bản đồ</button>
          <div class="min-w-0">
            <div class="inline-flex items-center gap-1.5 text-sm sm:text-base font-black text-slate-900 truncate">${regionIcon}<span class="truncate">${escapeHtml(meta.label)}</span></div>
            <div class="hidden sm:block text-[11px] font-semibold text-slate-500">4 thử thách tương tác · Kéo thả, Nối cặp, Sắp xếp &amp; Boss Bóng Đen</div>
          </div>
        </div>
        <div class="flex flex-wrap items-center gap-1.5 shrink-0">
          <span class="hidden md:inline text-[11px] font-bold text-slate-500 mr-1">Cấp học:</span>
          ${levelPills}
          <button type="button" id="map-fullscreen-btn" onclick="if(typeof window.toggleElementFullscreen==='function') window.toggleElementFullscreen(document.getElementById('quiz-view'), this)" class="inline-flex items-center gap-1 rounded-xl border border-blue-200 bg-blue-50 hover:bg-blue-100 px-3 py-1.5 text-xs font-extrabold text-blue-800 transition" title="Mở chế độ toàn màn hình">
            <svg class="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 3H5a2 2 0 0 0-2 2v3"/><path d="M21 8V5a2 2 0 0 0-2-2h-3"/><path d="M3 16v3a2 2 0 0 0 2 2h3"/><path d="M16 21h3a2 2 0 0 0 2-2v-3"/></svg>
            <span>Toàn màn hình</span>
          </button>
        </div>
      </div>
      <div class="overflow-hidden rounded-2xl sm:rounded-3xl border border-slate-200/80 bg-slate-950 shadow-lg">
        <iframe id="map-adventure-iframe" title="${escapeHtml(meta.label)}" class="map-adventure-iframe w-full border-0 block" allow="autoplay"></iframe>
      </div>
    </div>
  `;

  const iframe = document.getElementById('map-adventure-iframe');
  if (!iframe) return;

  const bundleEl = document.getElementById('map-adventure-game-bundle');
  if (bundleEl && bundleEl.textContent.trim()) {
    try {
      const binStr = atob(bundleEl.textContent.trim());
      const bytes = new Uint8Array(binStr.length);
      for (let i = 0; i < binStr.length; i++) bytes[i] = binStr.charCodeAt(i);
      let html = new TextDecoder('utf-8').decode(bytes);
      const cfgScript = `<script>window.__EMBED_CONFIG__ = ${JSON.stringify({ embed: true, region: meta.id, level: levelId, nick, cls })};</` + `script>`;
      html = html.replace('</head>', cfgScript + '\n</head>');
      iframe.srcdoc = html;
      return;
    } catch (e) {
      console.error('Map game bundle decode error:', e);
    }
  }
  const qs = new URLSearchParams({ embed: '1', region: String(meta.id), level: levelId, nick, cls });
  iframe.src = `games/map-adventure/index.html?${qs.toString()}`;
}
window.launchMapRegionIframe = launchMapRegionIframe;

if (!window.__MAP_GAME_MSG_BOUND__) {
  window.__MAP_GAME_MSG_BOUND__ = true;
  window.addEventListener('message', (ev) => {
    const data = ev && ev.data;
    if (!data || typeof data !== 'object') return;
    if (data.type === 'MAP_GAME_BACK') {
      closeMapAdventureGame();
    } else if (data.type === 'MAP_GAME_NEXT_REGION') {
      const nextSlug = MAP_REGION_ID_TO_SLUG[Number(data.nextRegionId)];
      if (nextSlug) launchMapRegionIframe(nextSlug);
    } else if (data.type === 'MAP_GAME_COMPLETE') {
      const slug = MAP_REGION_ID_TO_SLUG[Number(data.regionId)] || '';
      const rawScore = Math.max(0, Math.min(40, Number(data.score || 0)));
      const scaledScore = Math.round((rawScore / 40) * 65);
      const correctCount = Math.max(0, Math.min(4, Math.round((rawScore / 40) * 4)));
      if (slug) {
        state.progressMap[slug] = {
          topic_slug: slug,
          best_score: Math.max(scaledScore, Number(state.progressMap[slug]?.best_score || 0)),
          completed: data.passed ? 1 : (state.progressMap[slug]?.completed || 0)
        };
      }
      if (state.student) {
        if (data.passed) {
          const bonusXp = Math.max(10, rawScore);
          state.student.xp = Number(state.student.xp || 0) + bonusXp;
        }
        try { localStorage.setItem('dca_student', JSON.stringify(state.student)); } catch (_) {}
        const hXp = document.getElementById('header-xp');
        if (hXp) hXp.textContent = `${state.student.xp || 0} XP`;
        const mXp = document.getElementById('map-xp');
        if (mXp) mXp.textContent = `${state.student.xp || 0} XP`;
        if (state.useServer && state.student.id && slug) {
          apiFetch('/api/progress', {
            method: 'POST',
            body: JSON.stringify({
              student_id: state.student.id,
              topic_slug: slug,
              score: scaledScore,
              correct_count: correctCount,
              total_questions: 4
            })
          }).then(res => {
            if (res && typeof res.xp !== 'undefined') {
              state.student.xp = res.xp;
              state.student.badges = res.badges || state.student.badges;
              if (hXp) hXp.textContent = `${state.student.xp} XP`;
              if (mXp) mXp.textContent = `${state.student.xp} XP`;
            }
          }).catch(() => {});
        } else if (typeof syncOfflineTeacherResults === 'function') {
          syncOfflineTeacherResults();
        }
      }
      if (typeof showToast === 'function') {
        showToast(data.passed
          ? `Hoàn thành ${data.regionName || 'vùng chơi'} (${rawScore}/40 điểm · ${data.stars} sao)! Kết quả đã đồng bộ lên hệ thống.`
          : `Bạn đạt ${rawScore}/40 điểm ở ${data.regionName || 'vùng chơi'}. Thử lại để đạt từ 24 điểm nhé!`);
      }
    }
  });
}

function startLand(slug) {
  launchMapRegionIframe(slug);
}

function renderQuizQuestion() {
  state.answered = false;
  const q = state.activeQuestions[state.qIndex];
  const t = state.activeTopic;
  const qv = window.QuestionVisuals;
  const ic = qv ? qv.icons : {};
  const tSvg = (qv && qv.topics[q.topic_slug]) ? qv.topics[q.topic_slug].icon : (ic.shield || '');

  document.getElementById('q-land-badge').innerHTML = `${tSvg} <span>${escapeHtml(t.land_name)}</span>`;
  document.getElementById('q-diff-badge').textContent = q.difficulty;
  document.getElementById('q-score').textContent = state.sessionScore;
  document.getElementById('q-step-text').textContent = `Tình huống ${state.qIndex + 1} / ${state.activeQuestions.length}`;
  document.getElementById('q-combo-text').innerHTML = state.combo >= 2 ? `${ic.bolt || ''} Combo x${state.combo}` : '';
  document.getElementById('q-progress-bar').style.width = `${((state.qIndex + 1) / state.activeQuestions.length) * 100}%`;
  const qTextEl = document.getElementById('q-text');
  qTextEl.textContent = qv ? qv.stripKeyboardEmojis(q.question_text) : q.question_text;

  let visWrap = document.getElementById('q-visual-wrap');
  if (!visWrap && qTextEl && qTextEl.parentNode) {
    visWrap = document.createElement('div');
    visWrap.id = 'q-visual-wrap';
    qTextEl.parentNode.insertBefore(visWrap, qTextEl);
  }
  if (visWrap && qv) {
    visWrap.innerHTML = qv.renderQuestionVisualCard(q.topic_slug, q.question_text, q.visual_label || '');
  }

  const hintBox = document.getElementById('q-hint-box');
  hintBox.classList.add('hidden');
  hintBox.innerHTML = `${ic.bulb || ''} <strong>Gợi ý:</strong> ${escapeHtml(qv ? qv.stripKeyboardEmojis(q.hint || 'Hãy đọc kỹ dữ kiện an toàn trong tình huống.') : (q.hint || 'Hãy đọc kỹ dữ kiện an toàn trong tình huống.'))}`;
  document.getElementById('q-feedback').classList.add('hidden');

  const opts = [q.option_a, q.option_b, q.option_c, q.option_d];
  const letters = ['A', 'B', 'C', 'D'];
  const container = document.getElementById('q-options');
  container.innerHTML = '';

  opts.forEach((opt, i) => {
    if (!String(opt || '').trim()) return;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'option-btn flex w-full items-start gap-3 rounded-2xl border-2 border-pink-100 bg-white p-3.5 text-left text-sm font-medium text-slate-800';
    btn.innerHTML = `<span class="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-pink-100 text-xs font-extrabold text-pink-700">${letters[i]}</span><span>${escapeHtml(qv ? qv.stripKeyboardEmojis(opt) : opt)}</span>`;
    btn.addEventListener('click', () => handleQuizAnswer(i));
    container.appendChild(btn);
  });
}

function handleQuizAnswer(idx) {
  if (state.answered) return;
  state.answered = true;
  const q = state.activeQuestions[state.qIndex];
  const isCorrect = idx === Number(q.correct_index);
  const ic = window.QuestionVisuals ? window.QuestionVisuals.icons : {};
  logAnswer(q.id, q.topic_slug, isCorrect);

  document.querySelectorAll('#q-options button').forEach((btn, i) => {
    btn.disabled = true;
    btn.classList.remove('bg-white', 'border-pink-100', 'text-slate-800', 'font-medium');
    if (i === Number(q.correct_index)) {
      btn.classList.add('ans-correct', 'border-emerald-600', 'bg-emerald-100', 'text-emerald-950', 'font-extrabold');
    } else if (i === idx && !isCorrect) {
      btn.classList.add('ans-wrong', 'border-rose-600', 'bg-rose-100', 'text-rose-950', 'font-extrabold');
    } else {
      btn.classList.add('ans-dim');
    }
  });

  const fb = document.getElementById('q-feedback');
  const title = document.getElementById('q-fb-title');
  if (isCorrect) {
    state.sessionScore += 10;
    state.combo += 1;
    playTone('correct');
    fb.className = 'mt-5 rounded-2xl border border-emerald-200 bg-emerald-50 p-4';
    title.innerHTML = `${ic.check || ''} <span>Chính xác! (+10 XP)</span>`;
    title.className = 'inline-flex items-center gap-1.5 text-sm font-extrabold text-emerald-800';
  } else {
    state.combo = 0;
    playTone('wrong');
    fb.className = 'mt-5 rounded-2xl border border-rose-200 bg-rose-50 p-4';
    title.innerHTML = `${ic.cross || ''} <span>Chưa chính xác — Hãy xem giải thích!</span>`;
    title.className = 'inline-flex items-center gap-1.5 text-sm font-extrabold text-rose-800';
  }

  document.getElementById('q-fb-explain').innerHTML = `${escapeHtml(q.explanation)}${renderHandbookCitationHtml(q)}`;
  document.getElementById('q-score').textContent = state.sessionScore;
  document.getElementById('btn-next-q').textContent = state.qIndex + 1 < state.activeQuestions.length ? 'Tình huống tiếp theo →' : 'Hoàn thành vùng đất';
  const _ph = document.getElementById('hq-fb-placeholder');
        if (_ph) { _ph.classList.remove('flex'); _ph.classList.add('hidden'); _ph.style.display = 'none'; }
        fb.classList.remove('hidden');
}

async function finishLand() {
  const slug = state.activeTopic.slug;
  const correctCount = Math.round(state.sessionScore / 10);

  state.progressMap[slug] = {
    topic_slug: slug,
    best_score: Math.max(state.sessionScore, state.progressMap[slug]?.best_score || 0),
    completed: 1
  };

  if (state.useServer && state.student.id) {
    try {
      const res = await apiFetch('/api/progress', {
        method: 'POST',
        body: JSON.stringify({
          student_id: state.student.id,
          topic_slug: slug,
          score: state.sessionScore,
          correct_count: correctCount,
          total_questions: state.activeQuestions.length
        })
      });
      state.student.xp = res.xp;
      state.student.badges = res.badges;
      state.teacherResults = await apiFetch('/api/leaderboard').catch(() => state.teacherResults);
    } catch (e) {}
  } else {
    const xp = Object.values(state.progressMap).reduce((s, p) => s + p.best_score, 0);
    state.student.xp = xp;
  }

  const pct = state.activeQuestions.length ? Math.round((correctCount / state.activeQuestions.length) * 100) : 0;
  const rating = computeRating(pct);
  document.getElementById('header-xp').textContent = `${state.student.xp || 0} XP`;
  if (typeof confetti === 'function') confetti({ particleCount: 65, spread: 60, origin: { y: 0.6 } });
  showToast(`Hoàn thành ${state.activeTopic.land_name} (+${state.sessionScore} XP • ${pct}% • Xếp loại: ${rating})!`);
  if (!state.useServer) syncOfflineTeacherResults();
  renderWorldMap();
}

let _lbEventSource = null;
let _lbPollTimer = null;
let _lbPrevXpMap = {};
let _lbControlsBound = false;

async function refreshLeaderboardFromServer() {
  if (!state.useServer) {
    syncOfflineTeacherResults();
    renderLeaderboard();
    return;
  }
  try {
    const fresh = await apiFetch('/api/leaderboard');
    if (Array.isArray(fresh)) {
      state.teacherResults = fresh;
      const tsEl = document.getElementById('lb-last-updated');
      if (tsEl) tsEl.textContent = `· Cập nhật lúc ${new Date().toLocaleTimeString('vi-VN')}`;
    }
  } catch (_) {}
  renderLeaderboard();
}

function startLiveLeaderboard() {
  if (!_lbControlsBound) {
    _lbControlsBound = true;
    document.getElementById('lb-search')?.addEventListener('input', () => renderLeaderboard());
    document.getElementById('btn-lb-refresh')?.addEventListener('click', () => refreshLeaderboardFromServer());
  }
  refreshLeaderboardFromServer();

  if (state.useServer && typeof EventSource === 'function' && !_lbEventSource) {
    try {
      _lbEventSource = new EventSource('/api/leaderboard/stream');
      _lbEventSource.addEventListener('leaderboard', () => {
        refreshLeaderboardFromServer();
      });
      _lbEventSource.onerror = () => {
        // Tự dùng fallback polling nếu mạng tạm ngắt
      };
    } catch (_) {}
  }

  if (!_lbPollTimer) {
    _lbPollTimer = setInterval(() => {
      const panel = document.getElementById('tab-leaderboard');
      if (panel && !panel.classList.contains('hidden')) {
        refreshLeaderboardFromServer();
      }
    }, 8000);
  }
}

function stopLiveLeaderboard() {
  if (_lbEventSource) {
    try { _lbEventSource.close(); } catch (_) {}
    _lbEventSource = null;
  }
  if (_lbPollTimer) {
    clearInterval(_lbPollTimer);
    _lbPollTimer = null;
  }
}

function renderLeaderboard() {
  if (!state.useServer) syncOfflineTeacherResults();
  const filter = document.getElementById('lb-level-filter')?.value || 'ALL';
  const q = String(document.getElementById('lb-search')?.value || '').trim().toLowerCase();
  const rows = (state.teacherResults || []).filter(r => {
    if (filter !== 'ALL' && r.school_level !== filter) return false;
    if (q) {
      const hay = `${r.nickname || ''} ${r.class_name || ''}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  const podium = document.getElementById('lb-podium');
  if (podium) {
    const top3 = rows.slice(0, 3);
    const styles = [
      { rank: 'HẠNG 1', cls: 'border-amber-300 bg-gradient-to-br from-amber-50 via-white to-yellow-50 text-amber-900', pill: 'bg-amber-500 text-white' },
      { rank: 'HẠNG 2', cls: 'border-slate-300 bg-gradient-to-br from-slate-50 via-white to-indigo-50 text-slate-800', pill: 'bg-slate-600 text-white' },
      { rank: 'HẠNG 3', cls: 'border-orange-200 bg-gradient-to-br from-orange-50 via-white to-rose-50 text-orange-900', pill: 'bg-orange-500 text-white' }
    ];
    podium.innerHTML = top3.length
      ? top3.map((r, i) => `
          <div class="rounded-2xl border-2 p-4 flex items-center justify-between gap-3 shadow-xs ${styles[i].cls}">
            <div class="min-w-0">
              <span class="inline-block rounded-full px-2.5 py-0.5 text-[10px] font-black tracking-wide ${styles[i].pill}">${styles[i].rank}</span>
              <div class="mt-1.5 text-sm sm:text-base font-black truncate">${escapeHtml(r.nickname)}</div>
              <div class="text-[11px] font-semibold opacity-75">${escapeHtml(LEVEL_LABELS[r.school_level] || r.school_level)} • Lớp ${escapeHtml(r.class_name)}</div>
            </div>
            <div class="text-right shrink-0">
              <div class="text-xl font-black text-pink-600">${Number(r.xp || 0)}</div>
              <div class="text-[10px] font-extrabold uppercase text-slate-500">XP</div>
            </div>
          </div>`).join('')
      : '';
  }

  const tbody = document.getElementById('lb-body');
  if (!tbody) return;
  tbody.innerHTML = '';
  if (!rows.length) {
    tbody.innerHTML = '<tr><td colspan="5" class="py-8 text-center text-xs font-semibold text-slate-500">Chưa có dữ liệu học sinh phù hợp. Hãy hoàn thành thử thách trên Trang chủ hoặc Bản đồ 5 Vùng để ghi danh ngay!</td></tr>';
    return;
  }

  const curNick = String(state.student?.nickname || '').toLowerCase();
  const curCls = String(state.student?.class_name || '').toLowerCase();

  rows.forEach((r, idx) => {
    const key = `${r.id || r.nickname}_${r.class_name}`;
    const xpNum = Number(r.xp || 0);
    const justIncreased = _lbPrevXpMap[key] !== undefined && xpNum > _lbPrevXpMap[key];
    _lbPrevXpMap[key] = xpNum;

    const isMe = curNick && String(r.nickname || '').toLowerCase() === curNick && (!curCls || String(r.class_name || '').toLowerCase() === curCls);
    const rankBadge = idx === 0 ? '#1' : idx === 1 ? '#2' : idx === 2 ? '#3' : `#${idx + 1}`;
    const badges = Array.isArray(r.badges) ? r.badges : [];
    const tr = document.createElement('tr');
    tr.className = `${isMe ? 'bg-indigo-50/70' : ''} ${justIncreased ? 'bg-emerald-50 transition-colors duration-700' : ''}`;
    tr.innerHTML = `
      <td class="py-3 px-3 font-extrabold ${idx < 3 ? 'text-amber-600' : 'text-pink-700'}">${rankBadge}</td>
      <td class="py-3 px-3 font-bold text-slate-900">
        ${escapeHtml(r.nickname)}
        ${isMe ? '<span class="ml-1.5 rounded-full bg-indigo-600 px-2 py-0.5 text-[10px] font-extrabold text-white">Bạn</span>' : ''}
        ${justIncreased ? '<span class="ml-1 rounded-full bg-emerald-500 px-2 py-0.5 text-[10px] font-extrabold text-white">+XP mới</span>' : ''}
      </td>
      <td class="py-3 px-3 text-slate-600">${escapeHtml(LEVEL_LABELS[r.school_level] || r.school_level)} • ${escapeHtml(r.class_name)}</td>
      <td class="py-3 px-3"><span class="rounded-full bg-purple-50 px-2.5 py-0.5 text-xs font-semibold text-purple-800">${escapeHtml(badges[badges.length - 1] || 'Tân binh số')}</span></td>
      <td class="py-3 px-3 text-right font-extrabold text-pink-600">${xpNum} XP</td>
    `;
    tbody.appendChild(tr);
  });
}

let teacherFilteredResults = [];
let teacherAnalytics = { total_students: 0, topic_completion: {}, top_wrong_questions: [] };

function updateTeacherAuthUI() {
  const loginBox = document.getElementById('teacher-login-box');
  const dashBox = document.getElementById('teacher-dashboard-content');
  const badge = document.getElementById('teacher-auth-badge');
  const logoutBtn = document.getElementById('btn-teacher-logout');
  if (!loginBox || !dashBox) return;

  if (!state.useServer) {
    loginBox.classList.add('hidden');
    dashBox.classList.remove('hidden');
    if (badge) {
      badge.textContent = 'Chế độ xem trước offline';
      badge.classList.remove('hidden');
    }
    if (logoutBtn) logoutBtn.classList.add('hidden');
    return true;
  }

  const token = getTeacherToken();
  if (!token) {
    loginBox.classList.remove('hidden');
    dashBox.classList.add('hidden');
    if (badge) badge.classList.add('hidden');
    if (logoutBtn) logoutBtn.classList.add('hidden');
    return false;
  }

  loginBox.classList.add('hidden');
  dashBox.classList.remove('hidden');
  if (badge) {
    badge.textContent = `GV: ${getTeacherUsername() || 'admin'}`;
    badge.classList.remove('hidden');
  }
  if (logoutBtn) logoutBtn.classList.remove('hidden');
  return true;
}

async function fetchTeacherData() {
  if (!state.useServer) {
    syncOfflineTeacherResults();
    teacherFilteredResults = [...state.teacherResults];
    const lvl = document.getElementById('tr-filter-level')?.value || 'ALL';
    const cls = document.getElementById('tr-filter-class')?.value || 'ALL';
    teacherFilteredResults = teacherFilteredResults.filter(r =>
      (lvl === 'ALL' || r.school_level === lvl) &&
      (cls === 'ALL' || (r.class_name || '').toUpperCase() === cls.toUpperCase())
    ).map(r => {
      const s = r.scores || {};
      const completedCount = Object.values(s).filter(v => Number(v) > 0).length;
      const pct = completedCount > 0 ? Math.min(100, Math.round((Number(r.xp || 0) / (completedCount * 40)) * 100)) : null;
      return {
        ...r,
        accuracy_pct: r.accuracy_pct != null ? r.accuracy_pct : pct,
        rating: r.rating || (pct === null ? 'Chưa làm bài' : computeRating(pct))
      };
    });
    const topicCompletion = {};
    state.topics.forEach(t => {
      const cnt = teacherFilteredResults.filter(r => Number((r.scores || {})[t.slug] || 0) > 0).length;
      const tot = teacherFilteredResults.length;
      topicCompletion[t.slug] = { completed_students: cnt, total_students: tot, completion_pct: tot ? Math.round((cnt / tot) * 100) : 0 };
    });
    teacherAnalytics = { total_students: teacherFilteredResults.length, topic_completion: topicCompletion, top_wrong_questions: [] };
    return true;
  }

  if (!getTeacherToken()) return false;
  const lvl = document.getElementById('tr-filter-level')?.value || 'ALL';
  const cls = document.getElementById('tr-filter-class')?.value || 'ALL';
  const qs = new URLSearchParams();
  if (lvl && lvl !== 'ALL') qs.set('school_level', lvl);
  if (cls && cls !== 'ALL') qs.set('class_name', cls);
  const query = qs.toString() ? `?${qs.toString()}` : '';

  try {
    const [results, analytics] = await Promise.all([
      apiFetch(`/api/teacher/results${query}`),
      apiFetch(`/api/teacher/analytics${query}`)
    ]);
    teacherFilteredResults = Array.isArray(results) ? results : [];
    teacherAnalytics = analytics || { total_students: 0, topic_completion: {}, top_wrong_questions: [] };
    if (lvl === 'ALL' && cls === 'ALL') {
      state.teacherResults = teacherFilteredResults;
    }
    return true;
  } catch (err) {
    if (err.status === 401 || err.status === 403) {
      clearTeacherSession();
      updateTeacherAuthUI();
      showToast('Phiên đăng nhập giáo viên đã hết hạn. Vui lòng đăng nhập lại!', true);
    } else {
      showToast(err.message || 'Không thể tải dữ liệu giáo viên.', true);
    }
    return false;
  }
}

function populateTeacherClassFilter() {
  const sel = document.getElementById('tr-filter-class');
  if (!sel) return;
  const current = sel.value || 'ALL';
  const source = state.teacherResults.length ? state.teacherResults : teacherFilteredResults;
  const classes = Array.from(new Set(source.map(r => String(r.class_name || '').trim().toUpperCase()).filter(Boolean))).sort();
  sel.innerHTML = '<option value="ALL">Tất cả lớp</option>' +
    classes.map(c => `<option value="${escapeHtml(c)}">${escapeHtml(c)}</option>`).join('');
  if (current !== 'ALL' && classes.includes(current.toUpperCase())) {
    sel.value = current.toUpperCase();
  }
}

function resetQuestionForm() {
  const form = document.getElementById('add-question-form');
  if (form) form.reset();
  const editId = document.getElementById('nq-edit-id');
  if (editId) editId.value = '';
  const title = document.getElementById('nq-form-title');
  if (title) title.textContent = '+ Thêm tình huống tương tác mới';
  const submitBtn = document.getElementById('nq-submit-btn');
  if (submitBtn) submitBtn.textContent = 'Lưu tình huống';
  const cancelBtn = document.getElementById('nq-cancel-edit');
  if (cancelBtn) cancelBtn.classList.add('hidden');
}

async function renderTeacher() {
  if (!updateTeacherAuthUI()) return;
  const ok = await fetchTeacherData();
  if (!ok) return;
  populateTeacherClassFilter();

  const summaryEl = document.getElementById('tr-filter-summary');
  if (summaryEl) {
    summaryEl.textContent = `Hiển thị ${teacherFilteredResults.length} học sinh`;
  }

  const analyticsEl = document.getElementById('teacher-topic-analytics');
  if (analyticsEl) {
    const hasStudents = teacherFilteredResults.length > 0;
    const totalStudents = Math.max(1, teacherFilteredResults.length);
    analyticsEl.innerHTML = state.topics.map(t => {
      const avg = hasStudents ? Math.round(teacherFilteredResults.reduce((sum, r) => sum + Number((r.scores || {})[t.slug] || 0), 0) / totalStudents) : 0;
      const comp = (teacherAnalytics.topic_completion || {})[t.slug] || { completed_students: 0, completion_pct: 0 };
      const status = !hasStudents
        ? { label: 'Chưa có dữ liệu', cls: 'bg-slate-50 border-slate-200 text-slate-600' }
        : avg >= 30 ? { label: 'Điểm mạnh', cls: 'bg-emerald-50 border-emerald-200 text-emerald-800' } : { label: 'Cần củng cố', cls: 'bg-amber-50 border-amber-200 text-amber-800' };
      return `
        <div class="rounded-2xl border p-3 ${status.cls}">
          <div class="text-xs font-extrabold">${escapeHtml(t.icon)} ${escapeHtml(t.land_name)}</div>
          <div class="mt-1 text-lg font-extrabold">${avg} XP TB</div>
          <div class="text-[11px] font-bold">Hoàn thành: ${comp.completion_pct || 0}%</div>
          <div class="text-[10px] font-bold uppercase opacity-80">${status.label}</div>
        </div>
      `;
    }).join('');
  }

  const topWrongEl = document.getElementById('teacher-top-wrong-list');
  if (topWrongEl) {
    const list = teacherAnalytics.top_wrong_questions || [];
    if (!list.length) {
      topWrongEl.innerHTML = '<p class="text-slate-500">Chưa có dữ liệu trả lời sai từ học sinh (sẽ tự cập nhật khi học sinh trả lời câu hỏi ở chế độ có server).</p>';
    } else {
      topWrongEl.innerHTML = list.map((w, idx) => `
        <div class="flex items-start justify-between gap-3 rounded-xl bg-white border border-amber-100 p-2.5">
          <div>
            <span class="font-extrabold text-amber-800">#${idx + 1}</span>
            <span class="ml-1 rounded-full bg-purple-100 px-2 py-0.5 text-[10px] font-bold text-purple-800">${escapeHtml(w.topic_slug)}</span>
            <span class="ml-1 rounded-full bg-pink-100 px-2 py-0.5 text-[10px] font-bold text-pink-700">${escapeHtml(LEVEL_LABELS[w.school_level] || w.school_level)}</span>
            <div class="mt-1 font-semibold text-slate-900">${escapeHtml(w.question_text)}</div>
          </div>
          <div class="shrink-0 text-right">
            <div class="text-sm font-extrabold text-rose-600">${w.wrong_count}/${w.attempt_count} sai</div>
            <div class="text-[10px] font-bold text-slate-500">${w.wrong_pct}%</div>
          </div>
        </div>
      `).join('');
    }
  }

  const tbody = document.getElementById('teacher-results-body');
  tbody.innerHTML = '';
  if (!teacherFilteredResults.length) {
    tbody.innerHTML = '<tr><td colspan="10" class="py-8 text-center text-xs font-semibold text-slate-500">Chưa có kết quả học sinh phù hợp bộ lọc.</td></tr>';
  }
  teacherFilteredResults.forEach(r => {
    const s = r.scores || {};
    const mCount = r.completed_missions_count != null ? r.completed_missions_count : Object.keys(s).length * 4;
    const pctText = r.accuracy_pct != null ? ` <span class="text-[10px] text-slate-500">(${r.accuracy_pct}%)</span>` : '';
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td class="py-2.5 px-2 font-bold text-slate-900">${escapeHtml(r.avatar || '🦊')} ${escapeHtml(r.nickname)}</td>
      <td class="py-2.5 px-2 text-slate-600">${escapeHtml(LEVEL_LABELS[r.school_level] || '')} ${escapeHtml(r.class_name)}</td>
      <td class="py-2.5 px-2 text-center">${Number(s.password || 0)}</td>
      <td class="py-2.5 px-2 text-center">${Number(s.scam || 0)}</td>
      <td class="py-2.5 px-2 text-center">${Number(s.privacy || 0)}</td>
      <td class="py-2.5 px-2 text-center">${Number(s.netiquette || 0)}</td>
      <td class="py-2.5 px-2 text-center">${Number(s.copyright || 0)}</td>
      <td class="py-2.5 px-2 text-center font-bold text-purple-700">${mCount}/20</td>
      <td class="py-2.5 px-2 text-center whitespace-nowrap">${ratingBadgeHtml(r.rating)}${pctText}</td>
      <td class="py-2.5 px-2 text-right font-extrabold text-pink-600">${Number(r.xp || 0)}</td>
    `;
    tbody.appendChild(tr);
  });

  const qList = document.getElementById('teacher-questions-list');
  qList.innerHTML = '';
  state.questions.forEach(q => {
    const item = document.createElement('div');
    item.className = 'flex items-start justify-between gap-3 rounded-xl border border-pink-100 bg-white p-3 text-xs';
    item.innerHTML = `
      <div>
        <span class="rounded-full bg-purple-100 px-2 py-0.5 font-bold text-purple-800">${escapeHtml(q.topic_slug)}</span>
        <span class="rounded-full bg-pink-100 px-2 py-0.5 font-bold text-pink-700">${escapeHtml(q.school_level)}</span>
        <span class="rounded-full bg-slate-100 px-2 py-0.5 font-semibold text-slate-600">${escapeHtml(q.difficulty || 'Biết')}</span>
        <div class="mt-1 font-bold text-slate-900">${escapeHtml(q.question_text)}</div>
      </div>
      <div class="flex shrink-0 gap-1.5">
        <button type="button" data-qid="${Number(q.id)}" class="edit-q-btn rounded-lg bg-amber-50 px-2.5 py-1 font-bold text-amber-800 hover:bg-amber-100">Sửa</button>
        <button type="button" data-qid="${Number(q.id)}" class="del-q-btn rounded-lg bg-rose-50 px-2.5 py-1 font-bold text-rose-700 hover:bg-rose-100">Xóa</button>
      </div>
    `;
    qList.appendChild(item);
  });

  document.querySelectorAll('.edit-q-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = Number(btn.dataset.qid);
      const q = state.questions.find(x => Number(x.id) === id);
      if (!q) return;
      document.getElementById('nq-edit-id').value = String(q.id);
      document.getElementById('nq-topic').value = q.topic_slug;
      document.getElementById('nq-level').value = q.school_level;
      document.getElementById('nq-diff').value = q.difficulty || 'Biết';
      document.getElementById('nq-text').value = q.question_text || '';
      document.getElementById('nq-a').value = q.option_a || '';
      document.getElementById('nq-b').value = q.option_b || '';
      document.getElementById('nq-c').value = q.option_c || '';
      document.getElementById('nq-d').value = q.option_d || '';
      document.getElementById('nq-correct').value = String(q.correct_index || 0);
      document.getElementById('nq-explain').value = q.explanation || '';
      document.getElementById('nq-hint').value = q.hint || '';
      document.getElementById('nq-form-title').textContent = `✏️ Đang sửa tình huống #${q.id}`;
      document.getElementById('nq-submit-btn').textContent = 'Cập nhật tình huống';
      document.getElementById('nq-cancel-edit').classList.remove('hidden');
      document.getElementById('add-question-form').scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
  });

  document.querySelectorAll('.del-q-btn').forEach(btn => {
    btn.addEventListener('click', async () => {
      const id = Number(btn.dataset.qid);
      if (state.useServer) {
        try {
          await apiFetch(`/api/questions/${id}`, { method: 'DELETE' });
        } catch (err) {
          if (err.status === 401 || err.status === 403) {
            clearTeacherSession();
            updateTeacherAuthUI();
          }
          showToast(err.message || 'Không thể xóa câu hỏi!', true);
          return;
        }
      } else {
        try {
          const customQs = JSON.parse(localStorage.getItem('dca_custom_questions_v1') || '[]');
          localStorage.setItem('dca_custom_questions_v1', JSON.stringify(customQs.filter(q => Number(q.id) !== id)));
          const delIds = JSON.parse(localStorage.getItem('dca_deleted_questions_v1') || '[]');
          if (!delIds.includes(id)) {
            delIds.push(id);
            localStorage.setItem('dca_deleted_questions_v1', JSON.stringify(delIds));
          }
        } catch (err) {}
      }
      state.questions = state.questions.filter(q => Number(q.id) !== id);
      renderTeacher();
      showToast('Đã xóa tình huống!');
    });
  });
}

function csvCell(val) {
  const s = String(val == null ? '' : val).replace(/"/g, '""');
  return `"${s}"`;
}

function exportTeacherCSV() {
  const source = teacherFilteredResults.length ? teacherFilteredResults : state.teacherResults;
  const headers = ['Biệt danh', 'Cấp học', 'Lớp', 'Mật khẩu', 'Lừa đảo', 'Dữ liệu', 'Ứng xử', 'Bản quyền', 'Tỷ lệ đúng (%)', 'Xếp loại', 'Tổng XP'];
  const rows = source.map(r => {
    const s = r.scores || {};
    return [
      r.nickname,
      LEVEL_LABELS[r.school_level] || r.school_level,
      r.class_name,
      s.password || 0,
      s.scam || 0,
      s.privacy || 0,
      s.netiquette || 0,
      s.copyright || 0,
      r.accuracy_pct != null ? r.accuracy_pct : '',
      r.rating || 'Chưa làm bài',
      r.xp || 0
    ].map(csvCell).join(',');
  });
  const blob = new Blob(['\uFEFF' + [headers.map(csvCell).join(','), ...rows].join('\n')], { type: 'text/csv;charset=utf-8;' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'ket_qua_digital_citizen.csv';
  a.click();
  showToast('Đã xuất báo cáo CSV (UTF-8)!');
}

function _ensureActiveStudent() {
  if (state.student && state.student.nickname) return state.student;
  try {
    const saved = JSON.parse(localStorage.getItem('dca_student_profile_v1') || 'null');
    if (saved && saved.nickname) {
      state.student = saved;
      return state.student;
    }
  } catch (_) {}
  if (typeof ensureGuestStudent === 'function') ensureGuestStudent();
  if (!state.student) {
    state.student = { nickname: 'CongDanSo', school_level: state.schoolLevel || 'thcs', class_name: 'TUDO', xp: 0 };
  }
  return state.student;
}

async function saveTopicProgress(slug, score, correctCount, totalQ) {
  const stu = _ensureActiveStudent();
  state.progressMap[slug] = {
    topic_slug: slug,
    best_score: Math.max(score, state.progressMap[slug]?.best_score || 0),
    correct_count: Math.max(Number(correctCount || 0), state.progressMap[slug]?.correct_count || 0),
    total_questions: totalQ || 4,
    completed: 1
  };
  let syncedToServer = false;
  if (state.useServer && stu?.id) {
    try {
      const res = await apiFetch('/api/progress', {
        method: 'POST',
        body: JSON.stringify({
          student_id: stu.id,
          topic_slug: slug,
          score,
          correct_count: correctCount,
          total_questions: totalQ
        })
      });
      if (res && typeof res.xp === 'number') stu.xp = res.xp;
      if (res && res.badges) stu.badges = res.badges;
      syncedToServer = true;
      state.teacherResults = await apiFetch('/api/leaderboard').catch(() => state.teacherResults);
    } catch (e) {}
  }
  // Đảm bảo TẤT CẢ học sinh (kể cả học sinh tự do hoặc phiên không có stu.id) đều đồng bộ kết quả có xác thực JWT về trang Giáo viên
  if (!syncedToServer && location.protocol !== 'file:') {
    try {
      let stuTok = (typeof getStudentToken === 'function' ? getStudentToken() : '') || '';
      const nickStr = String(stu.nickname || 'CongDanSo').trim();
      const lvlStr = String(stu.school_level || state.schoolLevel || 'thcs');
      const clsStr = String(stu.class_name || 'TUDO').trim().toUpperCase();
      const avStr = String(stu.avatar || 'stu-01');
      if (!stuTok) {
        const lr = await fetch('/api/students/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ nickname: nickStr, school_level: lvlStr, class_name: clsStr, avatar: avStr })
        });
        const ld = await lr.json().catch(() => null);
        if (lr.ok && ld?.token) {
          stuTok = ld.token;
          if (typeof setStudentToken === 'function') setStudentToken(stuTok);
        }
      }
      const headers = { 'Content-Type': 'application/json' };
      if (stuTok) headers.Authorization = `Bearer ${stuTok}`;
      const resp = await fetch('/api/classroom/submit', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          nickname: nickStr,
          school_level: lvlStr,
          class_name: clsStr,
          avatar: avStr,
          topics: [{
            topic_slug: slug,
            score: Math.max(0, Number(score || 0)),
            correct_count: Math.max(0, Number(correctCount || 0)),
            total_questions: Math.max(1, Number(totalQ || 4))
          }],
          play_time: 60
        })
      });
      if (resp.ok) {
        const res = await resp.json().catch(() => null);
        if (res && res.student_id) stu.id = res.student_id;
        if (res && typeof res.xp === 'number') stu.xp = res.xp;
        if (res && res.badges) stu.badges = res.badges;
        syncedToServer = true;
      }
    } catch (_) {}
  }
  if (!syncedToServer) {
    const xp = Object.values(state.progressMap).reduce((s, p) => s + Number(p.best_score || 0), 0);
    stu.xp = Math.max(Number(stu.xp) || 0, xp);
    if (typeof window.syncOfflineProfileToTeacher === 'function') {
      try { window.syncOfflineProfileToTeacher(); } catch (_) {}
    }
    const nick = String(stu.nickname || 'CongDanSo');
    const lvl = String(stu.school_level || state.schoolLevel || 'thcs');
    const cls = String(stu.class_name || 'TUDO');
    const key = `${nick.toLowerCase()}__${lvl}__${cls}`;
    try {
      const store = JSON.parse(localStorage.getItem('dca_rpg_profiles_v1') || '{}');
      store[key] = { student: stu, progressMap: state.progressMap, rpgMissions: state.rpgMissions || {} };
      localStorage.setItem('dca_rpg_profiles_v1', JSON.stringify(store));
      localStorage.setItem('dca_student_profile_v1', JSON.stringify(stu));
    } catch (e) {}
  }
  const hdrXp = document.getElementById('header-xp');
  if (hdrXp) hdrXp.textContent = `${stu.xp || 0} XP`;
  const topXp = document.getElementById('topbar-stu-xp');
  if (topXp) topXp.textContent = `${stu.xp || 0} XP`;
}


function spawnAnswerFx(anchorEl, isCorrect, pts, comboCount) {
  try {
    if (!anchorEl || !isCorrect) return;
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const rect = anchorEl.getBoundingClientRect();
    const cx = rect.left + Math.min(rect.width * 0.5, 220);
    const cy = rect.top + rect.height * 0.5;

    const xpEl = document.createElement('div');
    xpEl.className = 'ans-xp-float';
    xpEl.textContent = `+${pts || 10} XP${comboCount >= 2 ? ` · Combo x${comboCount}` : ''}`;
    xpEl.style.left = `${cx}px`;
    xpEl.style.top = `${Math.max(56, rect.top + 4)}px`;
    document.body.appendChild(xpEl);
    setTimeout(() => xpEl.remove(), 900);

    const colors = ['#10B981', '#34D399', '#FACC15', '#38BDF8', '#A78BFA', '#FB7185'];
    for (let k = 0; k < 14; k++) {
      const p = document.createElement('span');
      p.className = 'ans-confetti-piece';
      const angle = (Math.PI * 2 * k) / 14 + (Math.random() - 0.5) * 0.35;
      const dist = 36 + Math.random() * 52;
      p.style.left = `${cx + (Math.random() - 0.5) * 40}px`;
      p.style.top = `${cy}px`;
      p.style.background = colors[k % colors.length];
      p.style.setProperty('--dx', `${Math.round(Math.cos(angle) * dist)}px`);
      p.style.setProperty('--dy', `${Math.round(Math.sin(angle) * dist - 18)}px`);
      p.style.setProperty('--rot', `${Math.round((Math.random() - 0.5) * 320)}deg`);
      document.body.appendChild(p);
      setTimeout(() => p.remove(), 760);
    }
  } catch (_) {}
}

// ==================== CHẾ ĐỘ TOÀN MÀN HÌNH DÙNG CHUNG (TRANG CHỦ · BẢN ĐỒ · LỚP HỌC) ====================
window.toggleElementFullscreen = function (targetEl, triggerBtn) {
  if (!targetEl) return;
  const fsIconExpand = '<svg class="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 3H5a2 2 0 0 0-2 2v3"/><path d="M21 8V5a2 2 0 0 0-2-2h-3"/><path d="M3 16v3a2 2 0 0 0 2 2h3"/><path d="M16 21h3a2 2 0 0 0 2-2v-3"/></svg>';
  const fsIconExit = '<svg class="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 14h6v6"/><path d="M20 10h-6V4"/><path d="M14 10l7-7"/><path d="M3 21l7-7"/></svg>';
  const setLabel = (isFs) => {
    if (!triggerBtn) return;
    triggerBtn.innerHTML = isFs
      ? `${fsIconExit}<span>Thu nhỏ</span>`
      : `${fsIconExpand}<span>Toàn màn hình</span>`;
  };

  const isCssFs = targetEl.classList.contains('quiz-fs-overlay');
  const isNativeFs = document.fullscreenElement === targetEl;

  if (isNativeFs) {
    document.exitFullscreen?.().catch(() => {});
    targetEl.classList.remove('quiz-fs-overlay');
    document.body.classList.remove('has-quiz-fs');
    setLabel(false);
    return;
  }
  if (isCssFs) {
    targetEl.classList.remove('quiz-fs-overlay');
    document.body.classList.remove('has-quiz-fs');
    setLabel(false);
    return;
  }

  targetEl.classList.add('quiz-fs-overlay');
  document.body.classList.add('has-quiz-fs');
  setLabel(true);
  if (typeof targetEl.requestFullscreen === 'function') {
    targetEl.requestFullscreen().catch(() => {});
  }
  const onFsChange = () => {
    if (!document.fullscreenElement && targetEl.classList.contains('quiz-fs-overlay')) {
      targetEl.classList.remove('quiz-fs-overlay');
      document.body.classList.remove('has-quiz-fs');
      setLabel(false);
      document.removeEventListener('fullscreenchange', onFsChange);
    }
  };
  document.addEventListener('fullscreenchange', onFsChange);
};

// ==================== HỆ THỐNG GIẤY KHEN 5 MỨC TOÀN CỤC (LUÔN SẴN SÀNG CHO TRANG CHỦ & PHÒNG LỚP QR) ====================
function getFiveTierEval(correctCount, totalCount) {
  const total = totalCount || 20;
  const pct = total ? Math.round((correctCount / total) * 100) : 0;
  const ic = window.QuestionVisuals ? window.QuestionVisuals.icons : {};
  if (correctCount >= 18 || pct >= 90) {
    return {
      tier: 'Xuất sắc',
      slug: 'xuat-sac',
      icon: ic.trophy || '',
      title: 'HIỆP SĨ CÔNG DÂN SỐ XUẤT SẮC',
      note: 'Xuất sắc làm chủ toàn diện 5 kỹ năng an toàn trên không gian mạng!',
      badgeCls: 'bg-amber-100 text-amber-900 border-amber-300',
      primary: '#B45309',
      accent: '#F59E0B',
      soft: '#FFFBEB',
      navy: '#1E3A8A'
    };
  }
  if (correctCount >= 16 || pct >= 80) {
    return {
      tier: 'Giỏi',
      slug: 'gioi',
      icon: ic.award || '',
      title: 'CHIẾN BINH CÔNG DÂN SỐ GIỎI',
      note: 'Nắm vững kỹ năng bảo vệ tài khoản, phòng tránh lừa đảo và ứng xử văn minh!',
      badgeCls: 'bg-emerald-100 text-emerald-900 border-emerald-300',
      primary: '#047857',
      accent: '#10B981',
      soft: '#ECFDF5',
      navy: '#064E3B'
    };
  }
  if (correctCount >= 13 || pct >= 65) {
    return {
      tier: 'Khá',
      slug: 'kha',
      icon: ic.star || '',
      title: 'CÔNG DÂN SỐ NĂNG ĐỘNG (XẾP LOẠI KHÁ)',
      note: 'Nền tảng an toàn số tốt — tiếp tục rèn luyện để đạt mức Giỏi và Xuất sắc nhé!',
      badgeCls: 'bg-blue-100 text-blue-900 border-blue-300',
      primary: '#1D4ED8',
      accent: '#3B82F6',
      soft: '#EFF6FF',
      navy: '#1E3A8A'
    };
  }
  if (correctCount >= 10 || pct >= 50) {
    return {
      tier: 'Trung bình',
      slug: 'trung-binh',
      icon: ic.book || '',
      title: 'NGƯỜI KHÁM PHÁ THẾ GIỚI SỐ (TRUNG BÌNH)',
      note: 'Đã hoàn thành nhiệm vụ — hãy ôn thêm Cẩm nang 62 trang để nâng cao điểm số nhé!',
      badgeCls: 'bg-orange-100 text-orange-900 border-orange-300',
      primary: '#C2410C',
      accent: '#F97316',
      soft: '#FFF7ED',
      navy: '#7C2D12'
    };
  }
  return {
    tier: 'Kém',
    slug: 'kem',
    icon: ic.sprout || '',
    title: 'GIẤY KHEN KHUYẾN KHÍCH (CẦN RÈN LUYỆN THÊM)',
    note: 'Cảm ơn em đã tham gia rèn luyện! Hãy xem lại giải thích từng câu và ôn Cẩm nang 62 trang rồi thử lại nhé!',
    badgeCls: 'bg-rose-100 text-rose-900 border-rose-300',
    primary: '#BE123C',
    accent: '#F43F5E',
    soft: '#FFF1F2',
    navy: '#881337'
  };
}

window.getFiveTierGiayKhen = function (correctCount, totalCount) {
  const base = getFiveTierEval(correctCount, totalCount);
  const tplList = Array.isArray(window.__CERT_TEMPLATES__) ? window.__CERT_TEMPLATES__ : null;
  if (tplList) {
    const hit = tplList.find(t => String(t.tier || '').toLowerCase() === String(base.tier || '').toLowerCase());
    if (hit) {
      return {
        ...base,
        title: String(hit.title || base.title).replace(/CHỨNG NHẬN THAM GIA/gi, 'GIẤY KHEN KHUYẾN KHÍCH'),
        note: hit.note || base.note
      };
    }
  }
  return base;
};

function drawQuizCertificate(canvas, info) {
  if (!canvas) return;
  const W = 1400, H = 990;
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const ev = info.evalInfo || getFiveTierEval(info.correct || 0, info.total || 20);

  // Warm ivory certificate paper background
  const bg = ctx.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, '#FFFFFF');
  bg.addColorStop(0.5, ev.soft || '#EFF6FF');
  bg.addColorStop(1, '#FFFFFF');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // Subtle radial centerpiece glow
  const rad = ctx.createRadialGradient(W / 2, H / 2, 40, W / 2, H / 2, 520);
  rad.addColorStop(0, 'rgba(99, 102, 241, 0.05)');
  rad.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = rad;
  ctx.fillRect(0, 0, W, H);

  // Outer royal border + inner fine border
  ctx.strokeStyle = ev.navy || '#1E3A8A';
  ctx.lineWidth = 14;
  ctx.strokeRect(32, 32, W - 64, H - 64);

  ctx.strokeStyle = ev.accent || '#3B82F6';
  ctx.lineWidth = 4;
  ctx.strokeRect(52, 52, W - 104, H - 104);

  ctx.strokeStyle = 'rgba(148, 163, 184, 0.45)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(64, 64, W - 128, H - 128);

  // Ornamental corner accents
  const corners = [[52, 52, 1, 1], [W - 52, 52, -1, 1], [52, H - 52, 1, -1], [W - 52, H - 52, -1, -1]];
  corners.forEach(([cx, cy, dx, dy]) => {
    ctx.fillStyle = ev.accent || '#3B82F6';
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + dx * 54, cy);
    ctx.lineTo(cx, cy + dy * 54);
    ctx.closePath();
    ctx.fill();
  });

  // Top program header
  ctx.textAlign = 'center';
  ctx.fillStyle = '#475569';
  ctx.font = '700 22px "Segoe UI", system-ui, sans-serif';
  ctx.fillText('CHƯƠNG TRÌNH GIÁO DỤC CÔNG DÂN SỐ · TỈNH TÁO ONLINE', W / 2, 128);

  // Decorative divider
  ctx.strokeStyle = ev.accent || '#3B82F6';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(W / 2 - 180, 148);
  ctx.lineTo(W / 2 + 180, 148);
  ctx.stroke();

  // Main title
  ctx.fillStyle = ev.navy || '#1E3A8A';
  ctx.font = '900 62px "Segoe UI", system-ui, sans-serif';
  ctx.fillText('GIẤY KHEN CÔNG DÂN SỐ', W / 2, 224);

  // Subtitle
  ctx.fillStyle = '#64748B';
  ctx.font = '600 25px "Segoe UI", system-ui, sans-serif';
  ctx.fillText('Trân trọng ghi nhận và khen thưởng học sinh:', W / 2, 286);

  // Student Name / Nickname
  ctx.fillStyle = '#0F172A';
  ctx.font = '900 54px "Segoe UI", system-ui, sans-serif';
  ctx.fillText(String(info.nickname || 'Công dân số'), W / 2, 362);

  // Class & Level line
  ctx.fillStyle = '#334155';
  ctx.font = '700 26px "Segoe UI", system-ui, sans-serif';
  ctx.fillText(`Lớp: ${info.className || 'Tự do'}   ·   Cấp học: ${info.levelLabel || 'Công dân số'}`, W / 2, 412);

  // Achievement text
  ctx.fillStyle = '#475569';
  ctx.font = '600 24px "Segoe UI", system-ui, sans-serif';
  ctx.fillText(`Đã hoàn thành trọn vẹn bộ ${info.total || 20} tình huống Công dân số (5 chủ đề an toàn mạng)`, W / 2, 468);

  // Prominent Rating Ribbon Pill
  const ribW = 620, ribH = 84, ribX = (W - ribW) / 2, ribY = 502;
  const ribGrad = ctx.createLinearGradient(ribX, ribY, ribX + ribW, ribY);
  ribGrad.addColorStop(0, ev.navy || '#1E3A8A');
  ribGrad.addColorStop(0.5, ev.primary || '#1D4ED8');
  ribGrad.addColorStop(1, ev.accent || '#3B82F6');
  ctx.fillStyle = ribGrad;
  const drawRR = (x, y, w, h, r) => {
    const rr = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rr, y);
    ctx.arcTo(x + w, y, x + w, y + h, rr);
    ctx.arcTo(x + w, y + h, x, y + h, rr);
    ctx.arcTo(x, y + h, x, y, rr);
    ctx.arcTo(x, y, x + w, y, rr);
    ctx.closePath();
  };
  drawRR(ribX, ribY, ribW, ribH, 42);
  ctx.fill();

  ctx.fillStyle = '#FFFFFF';
  ctx.font = '900 34px "Segoe UI", system-ui, sans-serif';
  ctx.fillText(`XẾP LOẠI: ${String(ev.tier || 'HOÀN THÀNH').toUpperCase()}`, W / 2, ribY + 54);

  // Metrics boxes
  const stats = [
    { label: 'KẾT QUẢ', val: `${info.correct ?? 0} / ${info.total || 20} câu đúng` },
    { label: 'TỶ LỆ CHÍNH XÁC', val: `${info.pct ?? 0}%` },
    { label: 'ĐIỂM THƯỞNG', val: `${info.score ?? 0} XP` }
  ];
  const boxW = 310, boxH = 92, gap = 36;
  const startX = (W - (boxW * 3 + gap * 2)) / 2;
  stats.forEach((st, i) => {
    const bx = startX + i * (boxW + gap);
    const by = 618;
    ctx.fillStyle = '#FFFFFF';
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.45)';
    ctx.lineWidth = 2;
    drawRR(bx, by, boxW, boxH, 18);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#64748B';
    ctx.font = '700 17px "Segoe UI", system-ui, sans-serif';
    ctx.fillText(st.label, bx + boxW / 2, by + 32);
    ctx.fillStyle = ev.primary || '#1D4ED8';
    ctx.font = '900 28px "Segoe UI", system-ui, sans-serif';
    ctx.fillText(st.val, bx + boxW / 2, by + 70);
  });

  // Commendation line
  ctx.fillStyle = '#334155';
  ctx.font = 'italic 600 22px "Segoe UI", system-ui, sans-serif';
  ctx.fillText(`"${ev.note || ''}"`, W / 2, 764);

  // Footer left: Date & Code / Level
  ctx.textAlign = 'left';
  ctx.fillStyle = '#475569';
  ctx.font = '600 21px "Segoe UI", system-ui, sans-serif';
  ctx.fillText(`Ngày cấp: ${info.dateStr || new Date().toLocaleDateString('vi-VN')}${info.certCode ? `   ·   Mã Giấy Khen: ${info.certCode}` : ''}`, 120, 862);
  ctx.fillStyle = '#94A3B8';
  ctx.font = '600 18px "Segoe UI", system-ui, sans-serif';
  ctx.fillText(info.teacherLine || 'Học mà chơi · Kết nối an toàn · Không tổn thương', 120, 896);

  // Footer right: Official Stamp Seal
  const sx = W - 255, sy = 856;
  ctx.save();
  ctx.translate(sx, sy);
  ctx.rotate(-0.08);
  ctx.strokeStyle = ev.primary || '#1D4ED8';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(0, 0, 68, 0, Math.PI * 2);
  ctx.stroke();
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.arc(0, 0, 56, 0, Math.PI * 2);
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = ev.primary || '#1D4ED8';
  ctx.font = '900 15px "Segoe UI", system-ui, sans-serif';
  ctx.fillText('TỈNH TÁO ONLINE', 0, -10);
  ctx.font = '800 13px "Segoe UI", system-ui, sans-serif';
  ctx.fillText('GIẤY KHEN', 0, 12);
  ctx.font = '700 12px "Segoe UI", system-ui, sans-serif';
  ctx.fillText(String(ev.tier || '').toUpperCase(), 0, 32);
  ctx.restore();
}
window.drawUnifiedGiayKhen = drawQuizCertificate;

function startHomeCampaign() {
  if (typeof window.hasConfirmedRoleForPlay === 'function' && !window.hasConfirmedRoleForPlay()) {
    window.requireRoleBeforePlay(
      () => startHomeCampaign(),
      'Học sinh bắt buộc chọn vai trò và nhập lớp trước khi bắt đầu làm 20 tình huống!'
    );
    return;
  }
  _ensureActiveStudent();
  const lvl = state.student?.school_level || state.schoolLevel || 'thcs';
  const topicOrder = ['password', 'scam', 'privacy', 'netiquette', 'copyright'];
  const allQs = [];
  topicOrder.forEach(slug => {
    const tQs = sortAndShuffleQuestions(state.questions.filter(q => q.topic_slug === slug && q.school_level === lvl), 4);
    allQs.push(...tQs);
  });

  const landing = document.getElementById('home-landing-content');
  const view = document.getElementById('home-quiz-view');
  if (!landing || !view) return;

  landing.classList.add('hidden');
  view.classList.remove('hidden');

  let idx = 0;
  let totalScore = 0;
  let combo = 0;
  const topicScores = { password: 0, scam: 0, privacy: 0, netiquette: 0, copyright: 0 };
  const topicCorrect = { password: 0, scam: 0, privacy: 0, netiquette: 0, copyright: 0 };

  function renderHomeQ() {
    const q = allQs[idx];
    const qv = window.QuestionVisuals;
    const ic = qv ? qv.icons : {};
    const t = state.topics.find(x => x.slug === q.topic_slug) || { title: q.topic_slug };
    const tIconSvg = (qv && qv.topics[q.topic_slug]) ? qv.topics[q.topic_slug].icon : (ic.shield || '');
    const tNum = topicOrder.indexOf(q.topic_slug) + 1;
    const pct = Math.round(((idx + 1) / allQs.length) * 100);
    const opts = [q.option_a, q.option_b, q.option_c, q.option_d].filter(o => String(o || '').trim().length > 0);
    const visualCardHtml = qv
      ? qv.renderQuestionVisualCard(q.topic_slug, q.question_text, q.visual_label || '')
      : '';
    let answered = false;

    view.innerHTML = `
      <div class="glass-card mx-auto max-w-7xl rounded-3xl p-5 sm:p-7 md:p-8 space-y-5">
        <div class="flex flex-wrap items-center justify-between gap-2 border-b border-pink-100 pb-3">
          <button type="button" id="hq-back" class="rounded-xl bg-pink-50 px-3.5 py-2 text-xs sm:text-sm font-extrabold text-pink-700 hover:bg-pink-100">← Quay lại Trang chủ</button>
          <div class="flex flex-wrap items-center gap-1.5">
            <span class="inline-flex items-center gap-1.5 rounded-full bg-purple-100 px-3 py-1 text-xs sm:text-sm font-bold text-purple-800">${tIconSvg}<span>Chủ đề ${tNum}/5: ${escapeHtml(t.title)}</span></span>
            <span class="rounded-full bg-emerald-100 px-2.5 py-1 text-xs sm:text-sm font-bold text-emerald-800">${escapeHtml(q.difficulty)}</span>
          </div>
          <div class="flex items-center gap-2">
            <span class="inline-flex items-center gap-1 rounded-full bg-pink-100 px-3.5 py-1 text-xs sm:text-sm font-extrabold text-pink-800">${ic.star || ''}<span>${totalScore} XP</span></span>
            <button type="button" id="hq-fullscreen-btn" onclick="if(typeof window.toggleElementFullscreen==='function') window.toggleElementFullscreen(document.getElementById('home-quiz-view'), this)" class="inline-flex items-center gap-1 rounded-xl border border-blue-200 bg-blue-50 hover:bg-blue-100 px-3 py-1.5 text-xs font-extrabold text-blue-800 transition" title="Mở chế độ toàn màn hình">
              <svg class="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 3H5a2 2 0 0 0-2 2v3"/><path d="M21 8V5a2 2 0 0 0-2-2h-3"/><path d="M3 16v3a2 2 0 0 0 2 2h3"/><path d="M16 21h3a2 2 0 0 0 2-2v-3"/></svg>
              <span>Toàn màn hình</span>
            </button>
          </div>
        </div>

        <div class="space-y-1.5">
          <div class="flex justify-between text-xs sm:text-sm font-semibold text-slate-500">
            <span>Tình huống ${idx + 1} / ${allQs.length} (${LEVEL_LABELS[lvl] || lvl})</span>
            <span class="inline-flex items-center gap-1 font-bold text-pink-600">${combo >= 2 ? `${ic.bolt || ''}<span>Combo x${combo}</span>` : ''}</span>
          </div>
          <div class="h-2.5 w-full overflow-hidden rounded-full bg-pink-100">
            <div class="brand-gradient h-full rounded-full transition-all" style="width: ${pct}%"></div>
          </div>
        </div>

        <!-- Bố cục 2 cột trên máy tính: Trái = Hình minh họa, Câu hỏi & Đáp án | Phải = Phản hồi & Giải thích -->
        <div class="grid gap-6 lg:grid-cols-12 items-start">
          <div class="lg:col-span-7 space-y-4">
            ${visualCardHtml}

            <div class="rounded-2xl border border-pink-200 bg-pink-50/60 p-5 sm:p-6">
              <h3 class="text-xl sm:text-2xl md:text-[24px] font-extrabold leading-snug text-slate-900">${escapeHtml(qv ? qv.stripKeyboardEmojis(q.question_text) : q.question_text)}</h3>
            </div>

            <div class="flex flex-wrap items-center gap-2">
              <button type="button" id="hq-hint-btn" class="inline-flex items-center gap-1.5 rounded-xl border border-purple-200 bg-purple-50 px-3.5 py-2 text-xs sm:text-sm font-bold text-purple-700 hover:bg-purple-100">${ic.bulb || ''}<span>Xem gợi ý</span></button>
              <button type="button" id="hq-tts-btn" class="inline-flex items-center gap-1.5 rounded-xl border border-indigo-200 bg-indigo-50 px-3.5 py-2 text-xs sm:text-sm font-extrabold text-indigo-700 hover:bg-indigo-100 transition">${ic.speaker || ''}<span>Đọc câu hỏi &amp; đáp án</span></button>
              <button type="button" id="hq-auto-tts-btn" class="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-600 hover:bg-slate-50 transition">${ic.speakerOff || ''}<span>Tự đọc: Tắt</span></button>
            </div>
            <div id="hq-hint-box" class="hidden rounded-xl border border-purple-200 bg-purple-50/70 px-4 py-3 text-sm sm:text-base font-medium text-purple-900">${escapeHtml(qv ? qv.stripKeyboardEmojis(q.hint || 'Hãy chọn phương án an toàn nhất.') : (q.hint || 'Hãy chọn phương án an toàn nhất.'))}</div>

            <div id="hq-options" class="space-y-3">
              ${opts.map((opt, i) => `
                <div class="relative flex items-stretch gap-2">
                  <button type="button" data-i="${i}" class="hq-opt option-btn flex flex-1 min-w-0 items-center gap-3.5 rounded-2xl border-2 border-pink-100 bg-white p-4 sm:p-5 pr-12 text-left text-base sm:text-lg font-semibold leading-snug text-slate-800">
                    <span class="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-pink-100 text-sm sm:text-base font-extrabold text-pink-700">${String.fromCharCode(65 + i)}</span>
                    <span class="min-w-0 flex-1 break-words">${escapeHtml(qv ? qv.stripKeyboardEmojis(opt) : opt)}</span>
                  </button>
                  <button type="button" data-speak-opt="${i}" title="Nghe đọc đáp án ${String.fromCharCode(65 + i)}" aria-label="Nghe đọc đáp án ${String.fromCharCode(65 + i)}" class="hq-opt-speak absolute right-3 top-1/2 -translate-y-1/2 z-20 flex h-8 w-8 items-center justify-center rounded-xl border border-indigo-100 bg-indigo-50/95 text-indigo-700 hover:bg-indigo-100 transition">${ic.speaker || 'A'}</button>
                </div>
              `).join('')}
            </div>
          </div>

          <aside class="lg:col-span-5 lg:sticky lg:top-4">
            <div id="hq-fb-placeholder" class="rounded-2xl border-2 border-dashed border-pink-200 bg-gradient-to-br from-pink-50/70 via-white to-indigo-50/60 p-6 text-center space-y-3 min-h-[260px] flex flex-col items-center justify-center">
              <div class="flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-100 text-indigo-700">${ic.bulb || ''}</div>
              <div class="text-base sm:text-lg font-extrabold text-slate-800">Phản hồi &amp; Giải thích</div>
              <p class="text-sm sm:text-base text-slate-500 max-w-xs leading-relaxed">Chọn một đáp án ở cột bên trái để xem ngay kết quả, giải thích chi tiết và mẹo ghi nhớ.</p>
            </div>

            <div id="hq-fb" class="hidden rounded-2xl border p-4 sm:p-5 space-y-3 transition-all">
              <div id="hq-fb-title" class="text-sm sm:text-base font-extrabold flex items-center gap-1.5"></div>
              <div id="hq-fb-compare" class="rounded-xl bg-white/80 border border-slate-200 px-3.5 py-2.5 text-xs sm:text-sm space-y-1"></div>
              <div class="rounded-xl bg-white/75 border border-slate-200/80 px-3.5 py-2.5 space-y-1.5">
                <div class="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wide text-slate-600">${ic.book || ''}<span>Giải thích chi tiết</span></div>
                <p class="text-base leading-relaxed text-slate-800">${escapeHtml(qv ? qv.stripKeyboardEmojis(q.explanation || 'Hãy luôn ưu tiên phương án an toàn và hỏi người lớn/thầy cô khi chưa chắc chắn.') : (q.explanation || ''))}</p>
              </div>
              <div class="rounded-xl bg-indigo-50/90 border border-indigo-200/80 px-4 py-3 text-sm sm:text-base text-indigo-900">
                <span class="inline-flex items-center gap-1 font-extrabold">${ic.bulb || ''}<span>Mẹo ghi nhớ:</span></span> ${escapeHtml(q.hint || ({
                  password: 'Mỗi tài khoản một mật khẩu mạnh riêng và luôn bật xác thực 2 lớp (2FA).',
                  scam: 'Gặp lời mời hấp dẫn hoặc yêu cầu chuyển tiền/mã OTP gấp, hãy dừng lại và xác minh qua kênh thật.',
                  privacy: 'Chỉ chia sẻ thông tin tối thiểu trên mạng; kiểm tra kỹ ảnh trước khi đăng công khai.',
                  netiquette: 'Tôn trọng, lắng nghe và không lan truyền nội dung xúc phạm hoặc chưa kiểm chứng.',
                  copyright: 'Tôn trọng tác giả bằng cách xin phép và ghi rõ nguồn khi sử dụng lại nội dung số.'
                }[q.topic_slug] || 'Luôn suy nghĩ kỹ trước khi bấm link hoặc chia sẻ thông tin trực tuyến.'))}
              </div>
              <div class="flex flex-wrap items-center justify-between gap-2">
                <button type="button" id="hq-fb-tts-btn" class="inline-flex items-center gap-1.5 rounded-xl border border-indigo-200 bg-white px-3.5 py-2.5 text-xs sm:text-sm font-extrabold text-indigo-700 hover:bg-indigo-50 transition">${ic.speaker || ''}<span>Nghe đáp án &amp; giải thích</span></button>
                <button type="button" id="hq-next" class="brand-gradient w-full sm:w-auto rounded-xl px-6 py-3 text-sm sm:text-base font-extrabold text-white shadow-md">${idx + 1 < allQs.length ? 'Tình huống tiếp theo →' : 'Xem Tổng Kết'}</button>
              </div>
            </div>
          </aside>
        </div>
      </div>
    `;

    const ttsBtn = document.getElementById('hq-tts-btn');
    const autoTtsBtn = document.getElementById('hq-auto-tts-btn');
    const fbTtsBtn = document.getElementById('hq-fb-tts-btn');
    let hqSpeakingMode = '';

    const pickViVoice = () => {
      try {
        const voices = window.speechSynthesis.getVoices() || [];
        return voices.find(v => /^vi[-_]?VN$/i.test(v.lang) && /google|hoaimy|linh|natural/i.test(v.name))
          || voices.find(v => /^vi/i.test(v.lang))
          || null;
      } catch (_) { return null; }
    };

    const syncHqTtsUi = () => {
      if (ttsBtn) {
        ttsBtn.innerHTML = hqSpeakingMode === 'q' ? `${ic.stop || ''}<span>Dừng đọc</span>` : `${ic.speaker || ''}<span>Đọc câu hỏi &amp; đáp án</span>`;
        ttsBtn.classList.toggle('bg-rose-50', hqSpeakingMode === 'q');
        ttsBtn.classList.toggle('text-rose-700', hqSpeakingMode === 'q');
        ttsBtn.classList.toggle('border-rose-300', hqSpeakingMode === 'q');
      }
      if (fbTtsBtn) {
        fbTtsBtn.innerHTML = hqSpeakingMode === 'fb' ? `${ic.stop || ''}<span>Dừng nghe</span>` : `${ic.speaker || ''}<span>Nghe đáp án &amp; giải thích</span>`;
      }
    };

    const stopHqSpeech = () => {
      hqSpeakingMode = '';
      try { if ('speechSynthesis' in window) window.speechSynthesis.cancel(); } catch (_) {}
      syncHqTtsUi();
    };

    const speakHqText = (text, mode) => {
      try {
        if (!('speechSynthesis' in window)) {
          if (typeof showToast === 'function') showToast('Trình duyệt hiện tại không hỗ trợ giọng đọc tự động.', true);
          return;
        }
        if (hqSpeakingMode === mode && window.speechSynthesis.speaking) {
          stopHqSpeech();
          return;
        }
        window.speechSynthesis.cancel();
        hqSpeakingMode = mode;
        syncHqTtsUi();
        const utt = new SpeechSynthesisUtterance(String(text || ''));
        utt.lang = 'vi-VN';
        utt.rate = 0.95;
        const v = pickViVoice();
        if (v) utt.voice = v;
        utt.onend = () => { if (hqSpeakingMode === mode) { hqSpeakingMode = ''; syncHqTtsUi(); } };
        utt.onerror = () => { if (hqSpeakingMode === mode) { hqSpeakingMode = ''; syncHqTtsUi(); } };
        window.speechSynthesis.speak(utt);
      } catch (_) {}
    };

    const buildHqFullSpeech = () => {
      const letters = ['A', 'B', 'C', 'D'];
      const spokenOpts = opts.map((o, i) => `Đáp án ${letters[i]}: ${o}`).join('. ');
      return `Câu hỏi: ${q.question_text}. ${spokenOpts}`;
    };

    const syncAutoTtsBtn = () => {
      const on = localStorage.getItem('tt_home_auto_tts') === '1';
      if (autoTtsBtn) {
        autoTtsBtn.innerHTML = on ? `${ic.speaker || ''}<span>Tự đọc: Bật</span>` : `${ic.speakerOff || ''}<span>Tự đọc: Tắt</span>`;
        autoTtsBtn.className = on
          ? 'inline-flex items-center gap-1.5 rounded-xl border border-emerald-300 bg-emerald-50 px-3 py-2 text-xs font-extrabold text-emerald-700 hover:bg-emerald-100 transition'
          : 'inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-600 hover:bg-slate-50 transition';
      }
      return on;
    };

    stopHqSpeech();
    if (syncAutoTtsBtn()) {
      setTimeout(() => speakHqText(buildHqFullSpeech(), 'q'), 220);
    }

    document.getElementById('hq-back').addEventListener('click', () => {
      stopHqSpeech();
      if (document.fullscreenElement) document.exitFullscreen?.().catch(() => {});
      view.classList.remove('quiz-fs-overlay');
      document.body.classList.remove('has-quiz-fs');
      view.classList.add('hidden');
      landing.classList.remove('hidden');
    });
    document.getElementById('hq-hint-btn').addEventListener('click', () => {
      document.getElementById('hq-hint-box').classList.remove('hidden');
    });
    ttsBtn?.addEventListener('click', () => speakHqText(buildHqFullSpeech(), 'q'));
    autoTtsBtn?.addEventListener('click', () => {
      const nextOn = localStorage.getItem('tt_home_auto_tts') !== '1';
      localStorage.setItem('tt_home_auto_tts', nextOn ? '1' : '0');
      syncAutoTtsBtn();
      if (nextOn) speakHqText(buildHqFullSpeech(), 'q');
      else stopHqSpeech();
    });
    view.querySelectorAll('.hq-opt-speak').forEach(spBtn => {
      spBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        const i = Number(spBtn.dataset.speakOpt);
        const letters = ['A', 'B', 'C', 'D'];
        speakHqText(`Đáp án ${letters[i]}: ${opts[i] || ''}`, `opt-${i}`);
      });
    });
    fbTtsBtn?.addEventListener('click', () => {
      const letters = ['A', 'B', 'C', 'D'];
      const cIdx = Number(q.correct_index);
      const expText = q.explanation || 'Hãy luôn ưu tiên phương án an toàn và hỏi người lớn khi chưa chắc chắn.';
      speakHqText(`Đáp án đúng là ${letters[cIdx]}: ${opts[cIdx] || ''}. Giải thích: ${expText}`, 'fb');
    });

    view.querySelectorAll('.hq-opt').forEach(btn => {
      btn.addEventListener('click', async () => {
        if (answered) return;
        answered = true;
        stopHqSpeech();
        const chosen = Number(btn.dataset.i);
        const ok = chosen === Number(q.correct_index);
        logAnswer(q.id, q.topic_slug, ok);
        view.querySelectorAll('.hq-opt').forEach((b, i) => {
          b.disabled = true;
          b.classList.remove('bg-white', 'border-pink-100', 'text-slate-800', 'font-medium');
          const badgeEl = b.querySelector('span:first-child');
          if (i === Number(q.correct_index)) {
            b.classList.add(ok ? 'ans-correct' : 'ans-correct-reveal', 'border-emerald-600', 'bg-emerald-100', 'text-emerald-950', 'font-extrabold');
            if (badgeEl) badgeEl.textContent = '✓';
          } else if (i === chosen && !ok) {
            b.classList.add('ans-wrong', 'border-rose-600', 'bg-rose-100', 'text-rose-950', 'font-extrabold');
            if (badgeEl) badgeEl.textContent = '✕';
          } else {
            b.classList.add('ans-dim');
          }
        });
        const fb = document.getElementById('hq-fb');
        const fbTitle = document.getElementById('hq-fb-title');
        const fbCompare = document.getElementById('hq-fb-compare');
        const letters = ['A', 'B', 'C', 'D'];
        const correctIdx = Number(q.correct_index);
        const chosenText = opts[chosen] || '';
        const correctText = opts[correctIdx] || '';
        if (ok) {
          playTone('correct');
          combo += 1;
          const pts = 10 + (combo >= 2 ? 2 : 0);
          totalScore += pts;
          topicScores[q.topic_slug] += pts;
          topicCorrect[q.topic_slug] += 1;
          if (typeof spawnAnswerFx === 'function') spawnAnswerFx(btn, true, pts, combo);
          fb.className = 'hq-fb-ok rounded-2xl border border-emerald-300 bg-emerald-50 p-4 sm:p-5 space-y-3 transition-all';
          fbTitle.className = 'text-sm sm:text-base font-extrabold text-emerald-800 flex items-center gap-1.5';
          fbTitle.innerHTML = `${ic.check || ''}<span>Chính xác! (+${pts} XP)${combo >= 2 ? ` · Combo x${combo}` : ''}</span>`;
          if (fbCompare) {
            fbCompare.innerHTML = `<div class="text-emerald-800"><span class="font-extrabold">✓ Đáp án đúng:</span> ${letters[correctIdx]}. ${escapeHtml(correctText)}</div>`;
          }
        } else {
          playTone('wrong');
          combo = 0;
          fb.className = 'hq-fb-err rounded-2xl border border-rose-300 bg-rose-50 p-4 sm:p-5 space-y-3 transition-all';
          fbTitle.className = 'text-sm sm:text-base font-extrabold text-rose-800 flex items-center gap-1.5';
          fbTitle.innerHTML = `${ic.cross || ''}<span>Chưa đúng rồi! Cùng xem lại giải thích bên dưới nhé:</span>`;
          if (fbCompare) {
            fbCompare.innerHTML = `
              <div class="text-rose-700"><span class="font-extrabold">✗ Em đã chọn:</span> ${letters[chosen]}. ${escapeHtml(chosenText)}</div>
              <div class="text-emerald-800"><span class="font-extrabold">✓ Đáp án đúng:</span> ${letters[correctIdx]}. ${escapeHtml(correctText)}</div>
            `;
          }
        }
        let citeEl = fb.querySelector('.hq-handbook-cite');
        if (!citeEl) {
          citeEl = document.createElement('div');
          citeEl.className = 'hq-handbook-cite';
          const nextBtn = document.getElementById('hq-next');
          const nextWrap = nextBtn && nextBtn.parentElement && nextBtn.parentElement !== fb ? nextBtn.parentElement : nextBtn;
          if (nextWrap && nextWrap.parentNode === fb) fb.insertBefore(citeEl, nextWrap);
          else fb.appendChild(citeEl);
        }
        citeEl.innerHTML = renderHandbookCitationHtml(q);
        const fbPh = document.getElementById('hq-fb-placeholder');
        if (fbPh) {
          fbPh.classList.add('hidden');
          fbPh.classList.remove('flex');
          fbPh.style.display = 'none';
        }
        fb.classList.remove('hidden');

        // Lưu tiến độ mỗi khi kết thúc 1 chủ đề (4 câu)
        const isEndOfTopic = (idx + 1) % 4 === 0 || idx + 1 === allQs.length;
        if (isEndOfTopic) {
          await saveTopicProgress(q.topic_slug, topicScores[q.topic_slug], topicCorrect[q.topic_slug], 4);
        }
      });
    });

    document.getElementById('hq-next').addEventListener('click', () => {
      stopHqSpeech();
      if (idx + 1 < allQs.length) {
        const prevSlug = allQs[idx].topic_slug;
        idx += 1;
        const nextSlug = allQs[idx].topic_slug;
        if (nextSlug !== prevSlug) {
          renderTopicTransition(prevSlug, nextSlug);
        } else {
          renderHomeQ();
        }
      } else {
        renderHomeSummary();
      }
    });
  }

  function renderTopicTransition(prevSlug, nextSlug) {
    const prevT = state.topics.find(x => x.slug === prevSlug) || { icon: '✅', title: prevSlug };
    const nextT = state.topics.find(x => x.slug === nextSlug) || { icon: '🛡️', title: nextSlug };
    const prevNum = topicOrder.indexOf(prevSlug) + 1;
    const nextNum = topicOrder.indexOf(nextSlug) + 1;
    const prevRight = topicCorrect[prevSlug] || 0;
    const prevXp = topicScores[prevSlug] || 0;

    playTone('correct');
    if (typeof confetti === 'function') {
      try { confetti({ particleCount: 45, spread: 60, origin: { y: 0.55 } }); } catch (_) {}
    }
    if (typeof showToast === 'function') {
      showToast(`Chuyển sang Chủ đề ${nextNum}/5: ${nextT.title}!`);
    }

    const colorByTopic = {
      password: 'from-cyan-600 to-blue-700',
      scam: 'from-purple-600 to-pink-600',
      privacy: 'from-emerald-600 to-teal-700',
      netiquette: 'from-rose-500 to-orange-500',
      copyright: 'from-indigo-600 to-amber-500'
    };
    const grad = colorByTopic[nextSlug] || 'from-pink-600 to-indigo-700';

    view.innerHTML = `
      <div class="glass-card mx-auto max-w-2xl rounded-3xl overflow-hidden shadow-xl border border-pink-100 text-center transition-all duration-300" style="animation: hqTopicPop .38s cubic-bezier(.22,1,.36,1);">
        <style>
          @keyframes hqTopicPop {
            0% { opacity: 0; transform: scale(.92) translateY(16px); }
            100% { opacity: 1; transform: scale(1) translateY(0); }
          }
          @keyframes hqIconFloat {
            0%, 100% { transform: translateY(0); }
            50% { transform: translateY(-6px); }
          }
        </style>
        <div class="bg-gradient-to-r ${grad} px-6 py-7 text-white relative overflow-hidden">
          <div class="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full bg-white/15 blur-2xl"></div>
          <div class="inline-flex items-center gap-1.5 rounded-full bg-white/20 px-3 py-1 text-xs font-extrabold backdrop-blur-xs mb-3">
            <span>CHUYỂN CHỦ ĐỀ</span>
            <span>•</span>
            <span>Chủ đề ${nextNum}/5</span>
          </div>
          <img src="assets/topic-${nextSlug}-3d.jpg" alt="${escapeHtml(nextT.title)}" class="mx-auto my-2 h-24 w-44 rounded-2xl object-cover border-2 border-white/40 shadow-lg" />
          <h2 class="text-2xl sm:text-3xl font-black tracking-tight mt-2">${escapeHtml(nextT.title)}</h2>
          <p class="text-xs sm:text-sm text-white/90 mt-1">Gồm 4 tình huống: 2 câu Biết • 1 câu Hiểu • 1 câu Vận dụng thực tế</p>
        </div>

        <div class="p-6 space-y-4 bg-white">
          <div class="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs sm:text-sm font-bold text-emerald-900 flex flex-wrap items-center justify-center gap-2">
            <span>Hoàn thành Chủ đề ${prevNum}/5 (${escapeHtml(prevT.title)}):</span>
            <span class="rounded-full bg-white px-2.5 py-0.5 text-emerald-700 border border-emerald-200">${prevRight}/4 câu đúng</span>
            <span class="rounded-full bg-white px-2.5 py-0.5 text-pink-700 border border-pink-200">+${prevXp} XP</span>
          </div>

          <button type="button" id="hq-continue-topic" class="brand-gradient w-full sm:w-auto rounded-2xl px-8 py-3.5 text-sm font-extrabold text-white shadow-lg hover:opacity-95 active:scale-[0.98] transition">
            Bắt Đầu Chủ Đề ${nextNum}: ${escapeHtml(nextT.title)} →
          </button>
        </div>
      </div>
    `;

    document.getElementById('hq-continue-topic').addEventListener('click', () => {
      renderHomeQ();
    });
  }

  function getFiveTierEval(correctCount, totalCount) {
    const total = totalCount || 20;
    const pct = total ? Math.round((correctCount / total) * 100) : 0;
    const ic = window.QuestionVisuals ? window.QuestionVisuals.icons : {};
    if (correctCount >= 18 || pct >= 90) {
      return {
        tier: 'Xuất sắc',
        slug: 'xuat-sac',
        icon: ic.trophy || '',
        title: 'HIỆP SĨ CÔNG DÂN SỐ XUẤT SẮC',
        note: 'Xuất sắc làm chủ toàn diện 5 kỹ năng an toàn trên không gian mạng!',
        badgeCls: 'bg-amber-100 text-amber-900 border-amber-300',
        primary: '#B45309',
        accent: '#F59E0B',
        soft: '#FFFBEB',
        navy: '#1E3A8A'
      };
    }
    if (correctCount >= 16 || pct >= 80) {
      return {
        tier: 'Giỏi',
        slug: 'gioi',
        icon: ic.award || '',
        title: 'CHIẾN BINH CÔNG DÂN SỐ GIỎI',
        note: 'Nắm vững kỹ năng bảo vệ tài khoản, phòng tránh lừa đảo và ứng xử văn minh!',
        badgeCls: 'bg-emerald-100 text-emerald-900 border-emerald-300',
        primary: '#047857',
        accent: '#10B981',
        soft: '#ECFDF5',
        navy: '#064E3B'
      };
    }
    if (correctCount >= 13 || pct >= 65) {
      return {
        tier: 'Khá',
        slug: 'kha',
        icon: ic.star || '',
        title: 'CÔNG DÂN SỐ NĂNG ĐỘNG (XẾP LOẠI KHÁ)',
        note: 'Nền tảng an toàn số tốt — tiếp tục rèn luyện để đạt mức Giỏi và Xuất sắc nhé!',
        badgeCls: 'bg-blue-100 text-blue-900 border-blue-300',
        primary: '#1D4ED8',
        accent: '#3B82F6',
        soft: '#EFF6FF',
        navy: '#1E3A8A'
      };
    }
    if (correctCount >= 10 || pct >= 50) {
      return {
        tier: 'Trung bình',
        slug: 'trung-binh',
        icon: ic.book || '',
        title: 'NGƯỜI KHÁM PHÁ THẾ GIỚI SỐ (TRUNG BÌNH)',
        note: 'Đã hoàn thành 20 tình huống — hãy ôn thêm Cẩm nang 62 trang để nâng cao điểm số nhé!',
        badgeCls: 'bg-orange-100 text-orange-900 border-orange-300',
        primary: '#C2410C',
        accent: '#F97316',
        soft: '#FFF7ED',
        navy: '#7C2D12'
      };
    }
    return {
      tier: 'Kém',
      slug: 'kem',
      icon: ic.sprout || '',
      title: 'GIẤY KHEN KHUYẾN KHÍCH (CẦN RÈN LUYỆN THÊM)',
      note: 'Cảm ơn em đã tham gia rèn luyện! Hãy xem lại giải thích từng câu và ôn Cẩm nang 62 trang rồi thử lại nhé!',
      badgeCls: 'bg-rose-100 text-rose-900 border-rose-300',
      primary: '#BE123C',
      accent: '#F43F5E',
      soft: '#FFF1F2',
      navy: '#881337'
    };
  }
  window.getFiveTierGiayKhen = function (correctCount, totalCount) {
    const base = getFiveTierEval(correctCount, totalCount);
    const tplList = Array.isArray(window.__CERT_TEMPLATES__) ? window.__CERT_TEMPLATES__ : null;
    if (tplList) {
      const hit = tplList.find(t => String(t.tier || '').toLowerCase() === String(base.tier || '').toLowerCase());
      if (hit) {
        return {
          ...base,
          title: String(hit.title || base.title).replace(/CHỨNG NHẬN THAM GIA/gi, 'GIẤY KHEN KHUYẾN KHÍCH'),
          note: hit.note || base.note
        };
      }
    }
    return base;
  };

  function drawQuizCertificate(canvas, info) {
    if (!canvas) return;
    const W = 1400, H = 990;
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d');
    const ev = info.evalInfo;

    // Warm ivory certificate paper background
    const bg = ctx.createLinearGradient(0, 0, W, H);
    bg.addColorStop(0, '#FFFFFF');
    bg.addColorStop(0.5, ev.soft);
    bg.addColorStop(1, '#FFFFFF');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Subtle radial centerpiece glow
    const rad = ctx.createRadialGradient(W / 2, H / 2, 40, W / 2, H / 2, 520);
    rad.addColorStop(0, 'rgba(99, 102, 241, 0.05)');
    rad.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = rad;
    ctx.fillRect(0, 0, W, H);

    // Outer royal border + inner fine border
    ctx.strokeStyle = ev.navy;
    ctx.lineWidth = 14;
    ctx.strokeRect(32, 32, W - 64, H - 64);

    ctx.strokeStyle = ev.accent;
    ctx.lineWidth = 4;
    ctx.strokeRect(52, 52, W - 104, H - 104);

    ctx.strokeStyle = 'rgba(148, 163, 184, 0.45)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(64, 64, W - 128, H - 128);

    // Ornamental corner accents
    const corners = [[52, 52, 1, 1], [W - 52, 52, -1, 1], [52, H - 52, 1, -1], [W - 52, H - 52, -1, -1]];
    corners.forEach(([cx, cy, dx, dy]) => {
      ctx.fillStyle = ev.accent;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + dx * 54, cy);
      ctx.lineTo(cx, cy + dy * 54);
      ctx.closePath();
      ctx.fill();
    });

    // Top program header
    ctx.textAlign = 'center';
    ctx.fillStyle = '#475569';
    ctx.font = '700 22px "Segoe UI", system-ui, sans-serif';
    ctx.fillText('CHƯƠNG TRÌNH GIÁO DỤC CÔNG DÂN SỐ · TỈNH TÁO ONLINE', W / 2, 128);

    // Decorative divider
    ctx.strokeStyle = ev.accent;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(W / 2 - 180, 148);
    ctx.lineTo(W / 2 + 180, 148);
    ctx.stroke();

    // Main title
    ctx.fillStyle = ev.navy;
    ctx.font = '900 62px "Segoe UI", system-ui, sans-serif';
    ctx.fillText('GIẤY KHEN CÔNG DÂN SỐ', W / 2, 224);

    // Subtitle
    ctx.fillStyle = '#64748B';
    ctx.font = '600 25px "Segoe UI", system-ui, sans-serif';
    ctx.fillText('Trân trọng ghi nhận và khen thưởng học sinh:', W / 2, 286);

    // Student Name / Nickname
    ctx.fillStyle = '#0F172A';
    ctx.font = '900 54px "Segoe UI", system-ui, sans-serif';
    ctx.fillText(info.nickname, W / 2, 362);

    // Class & Level line
    ctx.fillStyle = '#334155';
    ctx.font = '700 26px "Segoe UI", system-ui, sans-serif';
    ctx.fillText(`Lớp: ${info.className}   ·   Cấp học: ${info.levelLabel}`, W / 2, 412);

    // Achievement text
    ctx.fillStyle = '#475569';
    ctx.font = '600 24px "Segoe UI", system-ui, sans-serif';
    ctx.fillText(`Đã hoàn thành trọn vẹn bộ ${info.total} tình huống Công dân số (5 chủ đề an toàn mạng)`, W / 2, 468);

    // Prominent Rating Ribbon Pill
    const ribW = 620, ribH = 84, ribX = (W - ribW) / 2, ribY = 502;
    const ribGrad = ctx.createLinearGradient(ribX, ribY, ribX + ribW, ribY);
    ribGrad.addColorStop(0, ev.navy);
    ribGrad.addColorStop(0.5, ev.primary);
    ribGrad.addColorStop(1, ev.accent);
    ctx.fillStyle = ribGrad;
    const drawRR = (x, y, w, h, r) => {
      const rr = Math.min(r, w / 2, h / 2);
      ctx.beginPath();
      ctx.moveTo(x + rr, y);
      ctx.arcTo(x + w, y, x + w, y + h, rr);
      ctx.arcTo(x + w, y + h, x, y + h, rr);
      ctx.arcTo(x, y + h, x, y, rr);
      ctx.arcTo(x, y, x + w, y, rr);
      ctx.closePath();
    };
    drawRR(ribX, ribY, ribW, ribH, 42);
    ctx.fill();

    ctx.fillStyle = '#FFFFFF';
    ctx.font = '900 34px "Segoe UI", system-ui, sans-serif';
    ctx.fillText(`XẾP LOẠI: ${ev.tier.toUpperCase()}`, W / 2, ribY + 54);

    // Metrics boxes
    const stats = [
      { label: 'KẾT QUẢ', val: `${info.correct} / ${info.total} câu đúng` },
      { label: 'TỶ LỆ CHÍNH XÁC', val: `${info.pct}%` },
      { label: 'ĐIỂM THƯỞNG', val: `${info.score} XP` }
    ];
    const boxW = 310, boxH = 92, gap = 36;
    const startX = (W - (boxW * 3 + gap * 2)) / 2;
    stats.forEach((st, i) => {
      const bx = startX + i * (boxW + gap);
      const by = 618;
      ctx.fillStyle = '#FFFFFF';
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.45)';
      ctx.lineWidth = 2;
      drawRR(bx, by, boxW, boxH, 18);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#64748B';
      ctx.font = '700 17px "Segoe UI", system-ui, sans-serif';
      ctx.fillText(st.label, bx + boxW / 2, by + 32);
      ctx.fillStyle = ev.primary;
      ctx.font = '900 28px "Segoe UI", system-ui, sans-serif';
      ctx.fillText(st.val, bx + boxW / 2, by + 70);
    });

    // Commendation line
    ctx.fillStyle = '#334155';
    ctx.font = 'italic 600 22px "Segoe UI", system-ui, sans-serif';
    ctx.fillText(`"${ev.note}"`, W / 2, 764);

    // Footer left: Date & Code / Level
    ctx.textAlign = 'left';
    ctx.fillStyle = '#475569';
    ctx.font = '600 21px "Segoe UI", system-ui, sans-serif';
    ctx.fillText(`Ngày cấp: ${info.dateStr}${info.certCode ? `   ·   Mã Giấy Khen: ${info.certCode}` : ''}`, 120, 862);
    ctx.fillStyle = '#94A3B8';
    ctx.font = '600 18px "Segoe UI", system-ui, sans-serif';
    ctx.fillText(info.teacherLine || 'Học mà chơi · Kết nối an toàn · Không tổn thương', 120, 896);

    // Footer right: Official Stamp Seal
    const sx = W - 255, sy = 856;
    ctx.save();
    ctx.translate(sx, sy);
    ctx.rotate(-0.08);
    ctx.strokeStyle = ev.primary;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(0, 0, 68, 0, Math.PI * 2);
    ctx.stroke();
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(0, 0, 56, 0, Math.PI * 2);
    ctx.stroke();
    ctx.textAlign = 'center';
    ctx.fillStyle = ev.primary;
    ctx.font = '900 15px "Segoe UI", system-ui, sans-serif';
    ctx.fillText('TỈNH TÁO ONLINE', 0, -10);
    ctx.font = '800 13px "Segoe UI", system-ui, sans-serif';
    ctx.fillText('GIẤY KHEN', 0, 12);
    ctx.font = '700 12px "Segoe UI", system-ui, sans-serif';
    ctx.fillText(ev.tier.toUpperCase(), 0, 32);
    ctx.restore();
  }
  window.drawUnifiedGiayKhen = drawQuizCertificate;

  function renderHomeSummary() {
    _ensureActiveStudent();
    const totalCorrect = Object.values(topicCorrect).reduce((s, v) => s + v, 0);
    const totalQ = allQs.length || 20;
    const pct = totalQ ? Math.round((totalCorrect / totalQ) * 100) : 0;
    const ev = typeof window.getFiveTierGiayKhen === 'function'
      ? window.getFiveTierGiayKhen(totalCorrect, totalQ)
      : getFiveTierEval(totalCorrect, totalQ);

    // Đảm bảo đồng bộ đầy đủ 5 chủ đề của học sinh (kể cả học sinh tự do) về trang Giáo viên
    if (location.protocol !== 'file:') {
      const topicsPayload = topicOrder.map(slug => ({
        topic_slug: slug,
        score: Math.max(0, Number(topicScores[slug] || 0)),
        correct_count: Math.max(0, Number(topicCorrect[slug] || 0)),
        total_questions: 4
      }));
      (async () => {
        try {
          const nickStr = String(state.student.nickname || 'CongDanSo').trim();
          const lvlStr = String(lvl || state.student.school_level || 'thcs');
          const clsStr = String(state.student.class_name || 'TUDO').trim().toUpperCase();
          const avStr = String(state.student.avatar || 'stu-01');
          let stuTok = (typeof getStudentToken === 'function' ? getStudentToken() : '') || '';
          if (!stuTok) {
            const lr = await fetch('/api/students/login', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ nickname: nickStr, school_level: lvlStr, class_name: clsStr, avatar: avStr })
            });
            const ld = await lr.json().catch(() => null);
            if (lr.ok && ld?.token) {
              stuTok = ld.token;
              if (typeof setStudentToken === 'function') setStudentToken(stuTok);
            }
          }
          const headers = { 'Content-Type': 'application/json' };
          if (stuTok) headers.Authorization = `Bearer ${stuTok}`;
          await fetch('/api/classroom/submit', {
            method: 'POST',
            headers,
            body: JSON.stringify({
              nickname: nickStr,
              school_level: lvlStr,
              class_name: clsStr,
              avatar: avStr,
              topics: topicsPayload,
              play_time: 180
            })
          });
        } catch (_) {}
      })();
    }
    if (totalCorrect >= 10 && typeof confetti === 'function') {
      confetti({ particleCount: totalCorrect >= 16 ? 110 : 65, spread: 75, origin: { y: 0.6 } });
    }
    const levelLabel = LEVEL_LABELS[lvl] || lvl;
    const dateStr = new Date().toLocaleDateString('vi-VN');

    const qv = window.QuestionVisuals;
    const ic = qv ? qv.icons : {};
    const SUMMARY_TOPICS = [
      { slug: 'password', icon: ic.lock || '', name: 'Mật khẩu & Bảo mật' },
      { slug: 'scam', icon: ic.alert || '', name: 'Chống lừa đảo' },
      { slug: 'privacy', icon: ic.shield || '', name: 'Quyền riêng tư' },
      { slug: 'netiquette', icon: ic.chat || '', name: 'Ứng xử văn minh' },
      { slug: 'copyright', icon: ic.copyright || '', name: 'Bản quyền & Nguồn tin' }
    ];
    const topicBreakdownHtml = SUMMARY_TOPICS.map(t => {
      const c = topicCorrect[t.slug] || 0;
      return `<div class="rounded-xl border border-slate-200 bg-white px-3 py-2 text-left">
        <div class="inline-flex items-center gap-1 text-[11px] font-bold text-slate-500 truncate">${t.icon}<span>${escapeHtml(t.name)}</span></div>
        <div class="mt-0.5 text-sm font-black ${c >= 3 ? 'text-emerald-700' : (c >= 2 ? 'text-amber-700' : 'text-rose-700')}">${c} / 4 câu</div>
      </div>`;
    }).join('');

    view.innerHTML = `
      <div class="glass-card mx-auto max-w-4xl rounded-3xl p-5 sm:p-7 space-y-5 bg-white/95 border border-indigo-100 shadow-lg">
        <div class="text-center space-y-2">
          <div class="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border text-3xl ${ev.badgeCls}">${ev.icon}</div>
          <h2 class="text-xl sm:text-2xl font-black text-indigo-950">Hoàn Thành ${totalQ}/${totalQ} Tình Huống (${escapeHtml(levelLabel)})!</h2>
          <p class="text-xs sm:text-sm text-slate-600">
            Chúc mừng <strong>${escapeHtml(state.student.nickname)}</strong> (Lớp ${escapeHtml(state.student.class_name)}) — ${escapeHtml(ev.note)}
          </p>
        </div>

        <div class="grid grid-cols-3 gap-3 max-w-xl mx-auto">
          <div class="rounded-2xl bg-indigo-50 border border-indigo-100 p-3 text-center">
            <div class="text-[11px] font-bold text-indigo-700">Điểm đạt được</div>
            <div class="text-2xl font-black text-indigo-700">${totalScore} XP</div>
          </div>
          <div class="rounded-2xl bg-emerald-50 border border-emerald-100 p-3 text-center">
            <div class="text-[11px] font-bold text-emerald-700">Trả lời đúng</div>
            <div class="text-2xl font-black text-emerald-700">${totalCorrect} / ${totalQ}</div>
            <div class="text-[11px] font-bold text-emerald-600">${pct}%</div>
          </div>
          <div class="rounded-2xl bg-slate-50 border border-slate-200 p-3 flex flex-col items-center justify-center">
            <div class="text-[11px] font-bold text-slate-600 mb-1">Xếp loại</div>
            <span class="inline-flex items-center gap-1 rounded-full border px-3 py-1 text-xs font-black ${ev.badgeCls}">${ev.icon}<span>${ev.tier}</span></span>
          </div>
        </div>

        <!-- Bảng tiêu chí 5 mức đánh giá -->
        <div class="flex flex-wrap justify-center gap-1.5 text-[10.5px] font-bold">
          <span class="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 border ${ev.tier === 'Xuất sắc' ? 'bg-amber-100 text-amber-900 border-amber-400 ring-2 ring-amber-300' : 'bg-slate-50 text-slate-500 border-slate-200'}">${ic.trophy || ''}<span>Xuất sắc: 18–20/20</span></span>
          <span class="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 border ${ev.tier === 'Giỏi' ? 'bg-emerald-100 text-emerald-900 border-emerald-400 ring-2 ring-emerald-300' : 'bg-slate-50 text-slate-500 border-slate-200'}">${ic.award || ''}<span>Giỏi: 16–17/20</span></span>
          <span class="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 border ${ev.tier === 'Khá' ? 'bg-blue-100 text-blue-900 border-blue-400 ring-2 ring-blue-300' : 'bg-slate-50 text-slate-500 border-slate-200'}">${ic.star || ''}<span>Khá: 13–15/20</span></span>
          <span class="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 border ${ev.tier === 'Trung bình' ? 'bg-orange-100 text-orange-900 border-orange-400 ring-2 ring-orange-300' : 'bg-slate-50 text-slate-500 border-slate-200'}">${ic.book || ''}<span>Trung bình: 10–12/20</span></span>
          <span class="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 border ${ev.tier === 'Kém' ? 'bg-rose-100 text-rose-900 border-rose-400 ring-2 ring-rose-300' : 'bg-slate-50 text-slate-500 border-slate-200'}">${ic.sprout || ''}<span>Kém: &lt;10/20</span></span>
        </div>

        <div class="grid gap-2 sm:grid-cols-5">${topicBreakdownHtml}</div>

        <!-- Giấy khen Công dân số -->
        <div class="space-y-3">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <h3 class="inline-flex items-center gap-1.5 text-sm sm:text-base font-black text-indigo-950">${ic.award || ''}<span>Giấy Khen Công Dân Số (${escapeHtml(levelLabel)})</span></h3>
            <div class="flex flex-wrap gap-2">
              <button type="button" id="hq-dl-cert" class="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:opacity-95 px-4 py-2 text-xs font-extrabold text-white shadow-sm transition">${ic.download || ''}<span>Tải Giấy Khen (PNG)</span></button>
              <button type="button" id="hq-print-cert" class="inline-flex items-center gap-1.5 rounded-xl border border-indigo-200 bg-white hover:bg-indigo-50 px-3.5 py-2 text-xs font-extrabold text-indigo-800 transition">${ic.printer || ''}<span>In Giấy Khen</span></button>
            </div>
          </div>
          <div class="hq-cert-frame">
            <canvas id="hq-cert-canvas" aria-label="Giấy khen Công dân số"></canvas>
          </div>
        </div>

        <div class="flex flex-wrap justify-center gap-2.5 pt-2">
          <button type="button" id="hq-retry" class="inline-flex items-center gap-1.5 rounded-xl border border-indigo-200 bg-indigo-50 px-4 py-2.5 text-xs font-extrabold text-indigo-700 hover:bg-indigo-100">${ic.refresh || ''}<span>Chơi lại 20 tình huống</span></button>
          <button type="button" id="hq-go-lb" class="brand-gradient inline-flex items-center gap-1.5 rounded-xl px-5 py-2.5 text-xs font-extrabold text-white shadow">${ic.trophy || ''}<span>Xem Bảng điểm</span></button>
          <button type="button" id="hq-home-back" class="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50">Về Trang chủ</button>
        </div>
      </div>
    `;

    const certCanvas = document.getElementById('hq-cert-canvas');
    drawQuizCertificate(certCanvas, {
      nickname: state.student.nickname || 'Công dân số',
      className: state.student.class_name || 'Tự do',
      levelLabel,
      correct: totalCorrect,
      total: totalQ,
      pct,
      score: totalScore,
      dateStr,
      evalInfo: ev
    });

    document.getElementById('hq-dl-cert')?.addEventListener('click', () => {
      if (!certCanvas) return;
      const a = document.createElement('a');
      a.href = certCanvas.toDataURL('image/png');
      a.download = `giay_khen_tinh_tao_online_${lvl}_${ev.slug}.png`;
      a.click();
    });

    document.getElementById('hq-print-cert')?.addEventListener('click', () => {
      if (!certCanvas) return;
      const dataUrl = certCanvas.toDataURL('image/png');
      const w = window.open('', '_blank', 'width=1000,height=740');
      if (!w) { showToast('Trình duyệt chặn cửa sổ in. Em hãy bấm "Tải Giấy Khen (PNG)" nhé!', true); return; }
      w.document.write(`<!DOCTYPE html><html lang="vi"><head><meta charset="utf-8"><title>Giấy Khen Công Dân Số</title><style>body{margin:0;display:flex;align-items:center;justify-content:center;min-height:100vh;background:#f8fafc}img{max-width:100%;height:auto;box-shadow:0 12px 32px rgba(0,0,0,.18)}@media print{body{background:#fff}img{box-shadow:none;width:100%}}</style></head><body><img src="${dataUrl}" onload="window.print()" /></body></html>`);
      w.document.close();
    });

    document.getElementById('hq-retry').addEventListener('click', startHomeCampaign);
    document.getElementById('hq-go-lb').addEventListener('click', () => {
      view.classList.add('hidden');
      landing.classList.remove('hidden');
      switchTab('leaderboard');
    });
    document.getElementById('hq-home-back').addEventListener('click', () => {
      view.classList.add('hidden');
      landing.classList.remove('hidden');
    });
  }

  renderHomeQ();
}

window.onload = async function () {
  await ensureInitialDataReady();

  try {
    const savedLevel = localStorage.getItem('dca_school_level');
    if (savedLevel && ['tieuhoc', 'thcs', 'thpt'].includes(savedLevel)) {
      applyLevelTheme(savedLevel);
      const radio = document.querySelector(`input[name="school_level"][value="${savedLevel}"]`);
      if (radio) radio.checked = true;
    }
  } catch (e) {}

  document.querySelectorAll('input[name="school_level"]').forEach(r => {
    r.addEventListener('change', (e) => {
      const prevLevel = state.schoolLevel;
      const nextLevel = e.target.value;
      applyLevelTheme(nextLevel);
      if (prevLevel !== nextLevel) {
        const warn = document.getElementById('privacy-warning');
        if (warn) warn.classList.add('hidden');
      }
    });
  });

  document.querySelectorAll('.avatar-opt').forEach(btn => {
    btn.addEventListener('click', () => {
      state.avatar = btn.dataset.avatar;
      document.querySelectorAll('.avatar-opt').forEach(b => {
        b.className = b === btn
          ? 'avatar-opt h-12 w-full flex items-center justify-center rounded-xl border-2 border-pink-500 bg-pink-50 text-2xl transition'
          : 'avatar-opt h-12 w-full flex items-center justify-center rounded-xl border-2 border-slate-200 bg-white text-2xl hover:border-pink-300 transition';
      });
    });
  });

  document.getElementById('btn-random-nick')?.addEventListener('click', () => {
    const checkedLv = document.querySelector('input[name="school_level"]:checked')?.value || state.schoolLevel || 'thcs';
    const hints = LEVEL_FORM_HINTS[checkedLv] || LEVEL_FORM_HINTS.thcs;
    const base = hints.nicks[Math.floor(Math.random() * hints.nicks.length)];
    document.getElementById('input-nickname').value = base;
    document.getElementById('privacy-warning').classList.add('hidden');
  });

  document.getElementById('start-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const warn = document.getElementById('privacy-warning');
    const showWarn = (msg) => {
      if (warn) {
        warn.textContent = msg;
        warn.classList.remove('hidden');
      } else if (typeof showToast === 'function') {
        showToast(msg);
      }
    };

    if (typeof window.hasConfirmedRoleForPlay === 'function' && !window.hasConfirmedRoleForPlay()) {
      if (warn) warn.classList.add('hidden');
      window.requireRoleBeforePlay(
        () => startHomeCampaign(),
        'Học sinh bắt buộc chọn vai trò và nhập biệt danh, lớp học trước khi bắt đầu làm 20 tình huống!'
      );
      return;
    }

    let savedStu = state.student;
    if (!savedStu?.nickname) {
      try { savedStu = JSON.parse(localStorage.getItem('dca_student_v1') || 'null'); } catch (_) {}
    }
    if (savedStu?.avatar) state.avatar = savedStu.avatar;

    const nickname = (document.getElementById('input-nickname')?.value || savedStu?.nickname || '').trim();
    const class_name = (document.getElementById('input-class')?.value || savedStu?.class_name || '').trim().toUpperCase();
    if (!nickname || !class_name || class_name === 'TUDO') {
      if (typeof window.requireRoleBeforePlay === 'function') {
        window.requireRoleBeforePlay(
          () => startHomeCampaign(),
          'Học sinh bắt buộc chọn vai trò và nhập biệt danh, lớp học trước khi vào làm bài!'
        );
      } else if (typeof window.openRoleGate === 'function') {
        window.openRoleGate('student');
      }
      return;
    }

    const detectedLv = (typeof window.detectLevelFromClass === 'function') ? window.detectLevelFromClass(class_name) : '';
    if (!detectedLv) {
      showWarn(`⚠️ Lớp "${class_name}" không hợp lệ! Chỉ chấp nhận lớp 1–5 (Tiểu học), 6–9 (THCS) hoặc 10–12 (THPT).`);
      if (typeof window.openRoleGate === 'function') window.openRoleGate('student');
      return;
    }
    const school_level = detectedLv;
    if (typeof window.applySchoolLevelLock === 'function') {
      window.applySchoolLevelLock(detectedLv, class_name);
    }

    const cleanNick = nickname.replace(/\s+/g, ' ');
    if (cleanNick.length < 2 || cleanNick.length > 20) {
      showWarn('⚠️ Biệt danh phải dài từ 2 đến 20 ký tự.');
      return;
    }
    if (/[<>"'&`]/.test(cleanNick) || !/^[\p{L}\p{N} _-]+$/u.test(cleanNick)) {
      showWarn('⚠️ Biệt danh chỉ cho phép chữ cái (có dấu), số, khoảng trắng, _ và - (không dùng < > " \' & `).');
      return;
    }
    if (/@/.test(cleanNick) || /\d{9,12}/.test(cleanNick.replace(/\s+/g, '')) || cleanNick.split(/\s+/).length >= 3) {
      showWarn('⚠️ Vui lòng không nhập họ tên thật, SĐT, CCCD hoặc Email!');
      return;
    }
    if (warn) warn.classList.add('hidden');
    const nameWords = cleanNick.split(' ');
    let nickWarning = (nameWords.length === 2 && /^\p{Lu}\p{Ll}+$/u.test(nameWords[0]) && /^\p{Lu}\p{Ll}+$/u.test(nameWords[1]))
      ? 'Biệt danh có vẻ giống họ tên thật (ví dụ: Minh Anh). Em nên dùng biệt danh sáng tạo để bảo vệ quyền riêng tư!'
      : '';

    if (state.useServer) {
      try {
        const res = await apiFetch('/api/students/login', {
          method: 'POST',
          body: JSON.stringify({ nickname: cleanNick, school_level, class_name, avatar: state.avatar })
        });
        if (res.warning) nickWarning = res.warning;
        if (res.token) setStudentToken(res.token);
        state.student = res.student;
        state.progressMap = {};
        (res.progress || []).forEach(p => { state.progressMap[p.topic_slug] = p; });
        state.rpgMissions = {};
        (res.rpg_missions || []).forEach(m => {
          if (!state.rpgMissions[m.region_slug]) state.rpgMissions[m.region_slug] = {};
          if (m.completed) state.rpgMissions[m.region_slug][m.mission_num] = m.score;
        });
      } catch (err) {
        warn.textContent = '⚠️ ' + err.message;
        warn.classList.remove('hidden');
        return;
      }
    } else {
      const key = `${nickname.toLowerCase()}__${school_level}__${class_name}`;
      let store = {};
      try { store = JSON.parse(localStorage.getItem('dca_rpg_profiles_v1') || '{}'); } catch (e) {}
      if (store[key]) {
        state.student = { ...store[key].student, avatar: state.avatar };
        state.progressMap = store[key].progressMap || {};
        state.rpgMissions = store[key].rpgMissions || {};
      } else {
        state.student = { nickname, school_level, class_name, avatar: state.avatar, xp: 0, coins: 0, cosmetics: [], equipped_cosmetic: '', achievements: [], badges: ['Tân binh số'] };
        state.progressMap = {};
        state.rpgMissions = {};
      }
      if (typeof window.syncOfflineProfileToTeacher === 'function') window.syncOfflineProfileToTeacher();
    }

    try { localStorage.setItem('dca_student_v1', JSON.stringify(state.student)); } catch (_) {}
    document.getElementById('header-avatar').innerHTML = typeof window.renderAvatarHtml === 'function' ? window.renderAvatarHtml(state.student.avatar, 26) : state.student.avatar;
    document.getElementById('header-nick').textContent = state.student.nickname;
    document.getElementById('header-xp').textContent = `${state.student.xp || 0} XP`;
    document.getElementById('header-player').classList.remove('hidden');
    document.getElementById('header-player').classList.add('flex');
    if (nickWarning) showToast('💡 ' + nickWarning);

    let privacyAck = false;
    try { privacyAck = localStorage.getItem('dca_privacy_ack_v1') === '1'; } catch (err) {}
    if (!privacyAck) {
      const pModal = document.getElementById('privacy-notice-modal');
      if (pModal) {
        pModal.classList.remove('hidden');
        pModal.classList.add('flex');
        window.__afterPrivacyAck = () => startHomeCampaign();
        return;
      }
    }
    startHomeCampaign();
  });


  document.getElementById('nav-play-cta').addEventListener('click', () => {
    if (typeof window.openMinigameHub === 'function') window.openMinigameHub();
    else switchTab('minigame');
  });

  document.getElementById('btn-exit-minigame')?.addEventListener('click', () => {
    if (typeof window.closeMinigamePlayer === 'function') window.closeMinigamePlayer();
    switchTab('home');
  });

  document.getElementById('btn-exit-minigame-hub')?.addEventListener('click', () => {
    switchTab('home');
  });

  document.getElementById('btn-world-goto-minigame')?.addEventListener('click', () => {
    const mgZone = document.getElementById('world-minigame-zone');
    if (mgZone && !document.getElementById('tab-world')?.classList.contains('hidden')) {
      mgZone.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else if (typeof window.openMinigameHub === 'function') {
      window.openMinigameHub();
    } else {
      switchTab('minigame');
    }
  });

  document.getElementById('btn-empty-map-minigame')?.addEventListener('click', () => {
    if (typeof window.openMinigameHub === 'function') window.openMinigameHub();
    else switchTab('minigame');
  });

  document.getElementById('btn-empty-map-handbook')?.addEventListener('click', () => {
    switchTab('handbook');
  });

  document.querySelectorAll('.quick-card').forEach(card => {
    card.addEventListener('click', () => {
      const target = card.dataset.quick;
      if (target === 'world') switchTab('world');
      else if (target === 'lab') switchTab('lab');
      else if (target === 'minigame') { if (typeof window.openMinigameHub === 'function') window.openMinigameHub(); else switchTab('minigame'); }
      else if (target === 'leaderboard') switchTab('leaderboard');
      else if (target === 'teacher') switchTab('teacher');
      else if (target === 'guide') {
        switchTab('teacher');
        const gBtn = document.querySelector('.tsub-btn[data-tsub="guide"]');
        if (gBtn) gBtn.click();
      } else if (target === 'buttons5') {
        document.getElementById('section-5-buttons').scrollIntoView({ behavior: 'smooth' });
      } else if (target === 'hotline') {
        document.getElementById('section-hotline').scrollIntoView({ behavior: 'smooth' });
      }
    });
  });

  document.querySelectorAll('.nav-btn').forEach(b => b.addEventListener('click', () => switchTab(b.dataset.tab)));
  document.getElementById('btn-go-home').addEventListener('click', () => switchTab('home'));
  document.getElementById('btn-back-map').addEventListener('click', renderWorldMap);
  document.getElementById('btn-hint').addEventListener('click', () => document.getElementById('q-hint-box').classList.remove('hidden'));

  document.getElementById('btn-next-q').addEventListener('click', () => {
    if (state.qIndex + 1 < state.activeQuestions.length) {
      state.qIndex += 1;
      renderQuizQuestion();
    } else {
      finishLand();
    }
  });

  const soundToggleBtn = document.getElementById('sound-toggle');
  if (soundToggleBtn) {
    soundToggleBtn.addEventListener('click', () => {
      state.soundOn = !state.soundOn;
      soundToggleBtn.setAttribute('aria-pressed', state.soundOn ? 'true' : 'false');
      soundToggleBtn.title = state.soundOn ? 'Tắt âm thanh' : 'Bật âm thanh';
      soundToggleBtn.innerHTML = state.soundOn
        ? '<svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>'
        : '<svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="22" y1="9" x2="16" y2="15"/><line x1="16" y1="9" x2="22" y2="15"/></svg>';
    });
  }

  document.getElementById('lb-level-filter').addEventListener('change', renderLeaderboard);
  document.getElementById('btn-export-csv').addEventListener('click', exportTeacherCSV);

  document.querySelectorAll('.tsub-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.tsub-panel').forEach(p => p.classList.add('hidden'));
      document.getElementById(`tsub-${btn.dataset.tsub}`).classList.remove('hidden');
      document.querySelectorAll('.tsub-btn').forEach(b => {
        b.className = b === btn ? 'tsub-btn rounded-xl bg-pink-600 px-3.5 py-1.5 text-xs font-bold text-white' : 'tsub-btn rounded-xl bg-pink-50 px-3.5 py-1.5 text-xs font-bold text-pink-700';
      });
    });
  });

  const GUIDE_CONTENT = {
    tieuhoc: `<ul class="list-disc space-y-1.5 pl-5">
      <li><strong>0–5 phút (Khởi động):</strong> Giáo viên kể tình huống ngắn về người lạ tặng quà trong game; hướng dẫn học sinh chọn <em>Tiểu học</em>, nhân vật yêu thích, nhập biệt danh (bấm "Đã hiểu" ở thông báo quyền riêng tư).</li>
      <li><strong>5–25 phút (Khám phá 5 vùng đất):</strong> Học sinh chơi chậm rãi các câu hỏi lớp 1–5 (ưu tiên Pháo Đài Mật Khẩu và Chợ Tin Giả), đọc to phần giải thích cùng cô/thầy.</li>
      <li><strong>25–37 phút (Thảo luận bằng ngôn ngữ đơn giản):</strong> Cả lớp giơ tay trả lời: "Khi người lạ hỏi địa chỉ nhà, em làm gì?" và mở xem Top 3 câu hay sai.</li>
      <li><strong>37–45 phút (Tổng kết & khen thưởng):</strong> Khen ngợi các bạn đạt <em>Xuất sắc / Tốt</em>, nhắc 3 quy tắc vàng: <em>Không bấm link lạ – Không gửi mật khẩu – Hỏi bố mẹ/thầy cô</em>.</li>
    </ul>`,
    thcs: `<ul class="list-disc space-y-1.5 pl-5">
      <li><strong>0–5 phút (Khởi động):</strong> Học sinh chọn cấp <em>THCS</em>, nhập biệt danh ẩn danh + mã lớp, xác nhận thông báo quyền riêng tư.</li>
      <li><strong>5–25 phút (Chinh phục bản đồ & nhiệm vụ):</strong> Hoàn thành 5 vùng đất (20 tình huống THCS) về 2FA, Phishing, quyền riêng tư mạng xã hội, chống bắt nạt và bản quyền ảnh/nhạc.</li>
      <li><strong>25–37 phút (Phân tích dữ liệu lớp học):</strong> Giáo viên lọc theo lớp ở tab <em>Kết quả học sinh</em>, chiếu <em>Top 3 câu hỏi sai nhiều nhất</em> để học sinh tranh luận phương án đúng.</li>
      <li><strong>37–45 phút (Tổng kết & giao nhiệm vụ):</strong> Xuất CSV lưu điểm theo thang xếp loại, giao học sinh kiểm tra lại cài đặt quyền riêng tư tài khoản cá nhân ở nhà.</li>
    </ul>`,
    thpt: `<ul class="list-disc space-y-1.5 pl-5">
      <li><strong>0–5 phút (Khởi động):</strong> Nêu ngắn vấn đề an ninh mạng thực tế (lừa đảo Deepfake, Credential Stuffing, dấu chân số); học sinh vào cấp <em>THPT</em> bằng biệt danh ẩn danh.</li>
      <li><strong>5–23 phút (Thử thách chuyên sâu):</strong> Học sinh hoàn thành 20 tình huống THPT (ưu tiên mức Vận dụng) và có thể mở thêm minigame <em>Cờ Tỷ Phú Công Dân Số</em> để củng cố.</li>
      <li><strong>23–38 phút (Phản biện & xử lý tình huống):</strong> Phân tích dữ liệu hoàn thành từng chủ đề + Top 3 câu sai; thảo luận quy định pháp lý về phát ngôn mạng, giấy phép mã nguồn mở và liêm chính khi dùng AI.</li>
      <li><strong>38–45 phút (Đánh giá & xuất báo cáo):</strong> Nhận xét dựa trên bảng xếp loại (<em>Xuất sắc / Tốt / Đạt / Cần cố gắng</em>), xuất CSV UTF-8 và lưu phiếu đánh giá học sinh.</li>
    </ul>`
  };

  function renderGuideLevel(lvl) {
    const el = document.getElementById('guide-level-content');
    if (el) el.innerHTML = GUIDE_CONTENT[lvl] || GUIDE_CONTENT.tieuhoc;
    document.querySelectorAll('.guide-lvl-btn').forEach(b => {
      b.className = b.dataset.glevel === lvl
        ? 'guide-lvl-btn rounded-full bg-pink-600 px-3 py-1 text-[11px] font-bold text-white'
        : 'guide-lvl-btn rounded-full bg-white border border-pink-200 px-3 py-1 text-[11px] font-bold text-pink-700';
    });
  }
  renderGuideLevel('tieuhoc');
  document.querySelectorAll('.guide-lvl-btn').forEach(b => {
    b.addEventListener('click', () => renderGuideLevel(b.dataset.glevel));
  });

  const privacyAckBtn = document.getElementById('btn-privacy-ack');
  if (privacyAckBtn) {
    privacyAckBtn.addEventListener('click', () => {
      try { localStorage.setItem('dca_privacy_ack_v1', '1'); } catch (err) {}
      const pModal = document.getElementById('privacy-notice-modal');
      if (pModal) {
        pModal.classList.add('hidden');
        pModal.classList.remove('flex');
      }
      if (typeof window.__afterPrivacyAck === 'function') {
        const fn = window.__afterPrivacyAck;
        window.__afterPrivacyAck = null;
        fn();
      }
    });
  }

  const tlForm = document.getElementById('teacher-login-form');
  if (tlForm) {
    tlForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const errEl = document.getElementById('tl-error');
      const username = document.getElementById('tl-username').value.trim();
      const password = document.getElementById('tl-password').value;
      errEl.classList.add('hidden');
      try {
        const res = await apiFetch('/api/teacher/login', {
          method: 'POST',
          body: JSON.stringify({ username, password })
        });
        sessionStorage.setItem('dca_teacher_token', res.token);
        sessionStorage.setItem('dca_teacher_username', res.teacher?.full_name || res.teacher?.username || username);
        if (res.teacher?.school_name) sessionStorage.setItem('dca_teacher_school', res.teacher.school_name);
        tlForm.reset();
        showToast('Đăng nhập giáo viên thành công!');
        renderTeacher();
      } catch (err) {
        errEl.textContent = '⚠️ ' + (err.message || 'Đăng nhập thất bại.');
        errEl.classList.remove('hidden');
      }
    });
  }

  const tlLogout = document.getElementById('btn-teacher-logout');
  if (tlLogout) {
    tlLogout.addEventListener('click', () => {
      clearTeacherSession();
      resetQuestionForm();
      updateTeacherAuthUI();
      showToast('Đã đăng xuất tài khoản giáo viên.');
    });
  }

  const trLvl = document.getElementById('tr-filter-level');
  const trCls = document.getElementById('tr-filter-class');
  if (trLvl) trLvl.addEventListener('change', renderTeacher);
  if (trCls) trCls.addEventListener('change', renderTeacher);

  const cancelEditBtn = document.getElementById('nq-cancel-edit');
  if (cancelEditBtn) cancelEditBtn.addEventListener('click', resetQuestionForm);

  document.getElementById('add-question-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const editId = document.getElementById('nq-edit-id').value.trim();
    const payload = {
      topic_slug: document.getElementById('nq-topic').value,
      school_level: document.getElementById('nq-level').value,
      difficulty: document.getElementById('nq-diff').value,
      question_text: document.getElementById('nq-text').value.trim(),
      option_a: document.getElementById('nq-a').value.trim(),
      option_b: document.getElementById('nq-b').value.trim(),
      option_c: document.getElementById('nq-c').value.trim(),
      option_d: document.getElementById('nq-d').value.trim(),
      correct_index: Number(document.getElementById('nq-correct').value),
      explanation: document.getElementById('nq-explain').value.trim(),
      hint: document.getElementById('nq-hint').value.trim()
    };

    if (!payload.option_a || !payload.option_b || !payload.option_c) {
      showToast('Vui lòng nhập đầy đủ ít nhất 3 phương án A, B, C.', true);
      return;
    }
    if (payload.school_level !== 'tieuhoc' && !payload.option_d) {
      showToast('Cấp THCS và THPT cần nhập đầy đủ 4 phương án A, B, C, D.', true);
      return;
    }
    if (!payload.option_d && payload.correct_index > 2) {
      showToast('Câu hỏi 3 lựa chọn (để trống D) chỉ chọn đáp án đúng A, B hoặc C.', true);
      return;
    }

    try {
      if (editId) {
        const idNum = Number(editId);
        if (state.useServer) {
          await apiFetch(`/api/questions/${idNum}`, { method: 'PUT', body: JSON.stringify(payload) });
        } else {
          try {
            const customQs = JSON.parse(localStorage.getItem('dca_custom_questions_v1') || '[]');
            const idx = customQs.findIndex(q => Number(q.id) === idNum);
            if (idx >= 0) customQs[idx] = { ...payload, id: idNum };
            else customQs.push({ ...payload, id: idNum });
            localStorage.setItem('dca_custom_questions_v1', JSON.stringify(customQs));
          } catch (err) {}
        }
        const qIdx = state.questions.findIndex(q => Number(q.id) === idNum);
        if (qIdx >= 0) state.questions[qIdx] = { ...payload, id: idNum };
        showToast('Đã cập nhật tình huống!');
      } else {
        if (state.useServer) {
          const res = await apiFetch('/api/questions', { method: 'POST', body: JSON.stringify(payload) });
          payload.id = res.id;
        } else {
          payload.id = Date.now();
          try {
            const customQs = JSON.parse(localStorage.getItem('dca_custom_questions_v1') || '[]');
            customQs.push(payload);
            localStorage.setItem('dca_custom_questions_v1', JSON.stringify(customQs));
          } catch (err) {}
        }
        state.questions.push(payload);
        showToast('Đã thêm tình huống mới vào ngân hàng câu hỏi!');
      }
      resetQuestionForm();
      renderTeacher();
    } catch (err) {
      if (err.status === 401 || err.status === 403) {
        clearTeacherSession();
        updateTeacherAuthUI();
      }
      showToast(err.message || 'Không thể lưu tình huống!', true);
    }
  });
};
