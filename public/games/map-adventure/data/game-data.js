// TỆP DỮ LIỆU NỘI DUNG RIÊNG - TỈNH TÁO ONLINE (60 CÂU HỎI ĐA DẠNG)
window.DEFAULT_GAME_DATA = {
  "gameTitle": "TỈNH TÁO ONLINE",
  "subtitle": "Hành trình cùng Bin chống lại Bóng Đen",
  "defaultClassCodes": [
    "4A1",
    "8A1",
    "9A2",
    "11A1"
  ],
  "defaultLevel": "thcs",
  "assets": {
    "bin": "assets/characters/bin.svg",
    "bongDen": "assets/characters/bong-den.svg"
  },
  "levels": {
    "tieuhoc": {
      "id": "tieuhoc",
      "name": "Tiểu học",
      "sampleClass": "4A1",
      "certHeader": "CHƯƠNG TRÌNH GIÁO DỤC CÔNG DÂN SỐ — CẤP TIỂU HỌC",
      "regions": [
        {
          "id": 1,
          "name": "Vùng 1: Pháo Đài Mật Khẩu",
          "shortName": "Mật Khẩu",
          "topic": "Mật khẩu và bảo vệ thiết bị",
          "themeColor": "#2563eb",
          "background": "assets/backgrounds/vung-1.svg",
          "reward": {
            "id": "chia_khoa",
            "name": "Chìa khóa",
            "icon": "🗝️",
            "desc": "Mở khóa hành trình bảo mật. Đạt từ 32 điểm để giữ đủ 3 khiên ở Vùng 2."
          },
          "linkageRule": "Thưởng Chìa khóa. Dưới 32 điểm: Vùng 2 chỉ có 2 khiên.",
          "missions": [
            {
              "id": "TH-R1-M1",
              "order": 1,
              "isBoss": false,
              "type": "multi_select",
              "title": "Câu 1 • Chọn nhiều đáp án",
              "scenario": "Chọn tất cả các mật khẩu an toàn nhất để bảo vệ tài khoản học trực tuyến của em:",
              "options": [
                {
                  "id": "a",
                  "text": "123456",
                  "correct": false
                },
                {
                  "id": "b",
                  "text": "MeoCon@2025!",
                  "correct": true
                },
                {
                  "id": "c",
                  "text": "matkhau",
                  "correct": false
                },
                {
                  "id": "d",
                  "text": "HocGioi#2026",
                  "correct": true
                }
              ],
              "explanation": "Mật khẩu mạnh nên kết hợp chữ hoa, chữ thường, chữ số và ký tự đặc biệt để người khác khó đoán ra.",
              "hint": "Tìm các mật khẩu có đủ chữ hoa, chữ thường, số và ký tự đặc biệt."
            },
            {
              "id": "TH-R1-M2",
              "order": 2,
              "isBoss": false,
              "type": "drag_sort",
              "title": "Câu 2 • Kéo thả phân loại",
              "scenario": "Kéo thả các đối tượng sau vào đúng nhóm Có thể chia sẻ mật khẩu hoặc Không được chia sẻ mật khẩu:",
              "zones": [
                {
                  "id": "can",
                  "label": "Có thể chia sẻ mật khẩu"
                },
                {
                  "id": "cannot",
                  "label": "Không được chia sẻ mật khẩu"
                }
              ],
              "items": [
                {
                  "id": "i1",
                  "text": "Bố mẹ hoặc người giám hộ",
                  "zone": "can"
                },
                {
                  "id": "i2",
                  "text": "Tất cả bạn cùng lớp",
                  "zone": "cannot"
                },
                {
                  "id": "i3",
                  "text": "Người quen trên trò chơi trực tuyến",
                  "zone": "cannot"
                }
              ],
              "explanation": "Mật khẩu cần được giữ bí mật, chỉ chia sẻ với bố mẹ hoặc người giám hộ để được hỗ trợ khi cần.",
              "hint": "Chỉ người lớn đáng tin cậy trong gia đình mới nên biết mật khẩu của em."
            },
            {
              "id": "TH-R1-M3",
              "order": 3,
              "isBoss": false,
              "type": "true_false",
              "title": "Câu 3 • Đúng / Sai",
              "scenario": "Chọn Đúng hoặc Sai cho các nhận định về việc đặt mật khẩu bằng tên hoặc ngày sinh của chính mình:",
              "statements": [
                {
                  "id": "s1",
                  "text": "Người khác dễ dàng đoán ra và đăng nhập trái phép.",
                  "correct": true
                },
                {
                  "id": "s2",
                  "text": "Máy tính không cho phép nhập chữ cái làm mật khẩu.",
                  "correct": false
                },
                {
                  "id": "s3",
                  "text": "Tên và ngày sinh là thông tin dễ tìm thấy nên không an toàn khi làm mật khẩu.",
                  "correct": true
                }
              ],
              "explanation": "Tên và ngày sinh là thông tin dễ tìm thấy, nếu dùng làm mật khẩu thì người xấu có thể đoán trúng rất nhanh.",
              "hint": "Máy tính vẫn cho nhập chữ cái, nhưng tên và ngày sinh lại quá dễ đoán."
            },
            {
              "id": "TH-R1-M4",
              "order": 4,
              "isBoss": true,
              "timeLimit": 60,
              "type": "mcq",
              "title": "Câu 4 • TRÙM BÓNG ĐEN",
              "scenario": "Sau khi học xong trên máy tính ở phòng Tin học của trường, em nên làm gì trước khi rời khỏi chỗ ngồi?",
              "options": [
                {
                  "id": "a",
                  "text": "Tắt màn hình và để nguyên tài khoản đang đăng nhập",
                  "correct": false
                },
                {
                  "id": "b",
                  "text": "Đăng xuất (thoát) khỏi tài khoản của mình",
                  "correct": true
                },
                {
                  "id": "c",
                  "text": "Ghi mật khẩu ra giấy dán lên màn hình cho lần sau",
                  "correct": false
                }
              ],
              "explanation": "Đăng xuất khỏi tài khoản trên máy tính dùng chung giúp tránh việc người dùng sau xem hoặc thay đổi dữ liệu của em.",
              "hint": "Đừng để tài khoản của em mở sẵn cho người dùng sau."
            }
          ]
        },
        {
          "id": 2,
          "name": "Vùng 2: Chợ Tin Giả",
          "shortName": "Chống Lừa Đảo",
          "topic": "Phòng tránh lừa đảo trực tuyến",
          "themeColor": "#ea580c",
          "background": "assets/backgrounds/vung-2.svg",
          "reward": {
            "id": "kinh_soi",
            "name": "Kính soi",
            "icon": "🔍",
            "desc": "Vật phẩm soi manh mối: cho phép dùng gợi ý 1 lần ở Vùng 3."
          },
          "linkageRule": "Thưởng Kính soi: dùng gợi ý 1 lần ở Vùng 3.",
          "missions": [
            {
              "id": "TH-R2-M1",
              "order": 1,
              "isBoss": false,
              "type": "fill_blank",
              "title": "Câu 5 • Kéo thả điền từ",
              "scenario": "Khi đang xem hoạt hình trên mạng, một cửa sổ bất ngờ hiện lên báo \"Chúc mừng bạn trúng điện thoại miễn phí, bấm vào đây ngay!\". Kéo thả từ thích hợp để hoàn thành câu:",
              "template": "Các thông báo trúng thưởng bất ngờ không rõ nguồn gốc thường là {{0}} hoặc chứa {{1}}.",
              "blanks": [
                "bẫy lừa đảo",
                "phần mềm độc hại"
              ],
              "wordBank": [
                "bẫy lừa đảo",
                "phần mềm độc hại",
                "nhà trường",
                "bài tập"
              ],
              "explanation": "Các thông báo trúng thưởng bất ngờ không rõ nguồn gốc thường là bẫy lừa đảo hoặc chứa phần mềm độc hại.",
              "hint": "Hai cụm từ đều nói về nguy cơ mất an toàn trên mạng."
            },
            {
              "id": "TH-R2-M2",
              "order": 2,
              "isBoss": false,
              "type": "match_columns",
              "title": "Câu 6 • Nối cột",
              "scenario": "Nối mỗi tình huống ở Cột A với hành động an toàn ở Cột B:",
              "leftItems": [
                {
                  "id": "l1",
                  "text": "Gặp một đường link lạ gửi qua tin nhắn.",
                  "matchId": "r1"
                },
                {
                  "id": "l2",
                  "text": "Thấy cửa sổ báo trúng điện thoại miễn phí khi đang xem hoạt hình.",
                  "matchId": "r2"
                }
              ],
              "rightItems": [
                {
                  "id": "r1",
                  "text": "Không bấm vào và hỏi ý kiến bố mẹ hoặc thầy cô."
                },
                {
                  "id": "r2",
                  "text": "Đóng cửa sổ ngay, không bấm vào đường link quảng cáo."
                }
              ],
              "allowReuseB": false,
              "explanation": "Tuyệt đối không bấm vào đường link lạ hay quảng cáo trúng thưởng bất ngờ; hãy đóng lại và hỏi người lớn để kiểm tra độ an toàn trước.",
              "hint": "Gặp link lạ thì hỏi người lớn; gặp cửa sổ quảng cáo thì đóng ngay."
            },
            {
              "id": "TH-R2-M3",
              "order": 3,
              "isBoss": false,
              "type": "multi_select",
              "title": "Câu 7 • Chọn nhiều đáp án",
              "scenario": "Chọn tất cả các lý do giải thích vì sao một người lạ trên mạng có thể giả làm nhân vật hoạt hình hoặc tặng quà miễn phí trong game để nhắn tin cho em:",
              "options": [
                {
                  "id": "a",
                  "text": "Họ muốn tạo lòng tin để lừa em cung cấp thông tin cá nhân.",
                  "correct": true
                },
                {
                  "id": "b",
                  "text": "Họ muốn đánh cắp mật khẩu hoặc tài khoản trò chơi của em.",
                  "correct": true
                },
                {
                  "id": "c",
                  "text": "Họ có quá nhiều quà nên muốn phát miễn phí cho mọi người.",
                  "correct": false
                },
                {
                  "id": "d",
                  "text": "Trò chơi bắt buộc người chơi phải kết bạn với người lạ.",
                  "correct": false
                }
              ],
              "explanation": "Kẻ xấu thường dùng quà tặng hấp dẫn để tạo lòng tin, từ đó đánh cắp tài khoản hoặc thông tin cá nhân của trẻ em.",
              "hint": "Kẻ xấu dùng quà miễn phí để đánh cắp thông tin và tài khoản."
            },
            {
              "id": "TH-R2-M4",
              "order": 4,
              "isBoss": true,
              "timeLimit": 60,
              "type": "multi_select",
              "title": "Câu 8 • TRÙM BÓNG ĐEN",
              "scenario": "Trong một trò chơi trực tuyến, nhân vật tên \"Admin_QuaTang\" nhắn cho Minh: \"Gửi cho chú tên đăng nhập và mật khẩu để chú nạp kim cương miễn phí nhé!\". Chọn tất cả các hành động Minh nên làm:",
              "options": [
                {
                  "id": "a",
                  "text": "Từ chối và không trả lời tin nhắn đó.",
                  "correct": true
                },
                {
                  "id": "b",
                  "text": "Gửi tên đăng nhập nhưng không gửi mật khẩu.",
                  "correct": false
                },
                {
                  "id": "c",
                  "text": "Báo ngay cho bố mẹ biết sự việc.",
                  "correct": true
                },
                {
                  "id": "d",
                  "text": "Gửi mật khẩu ngay để nhận kim cương.",
                  "correct": false
                }
              ],
              "explanation": "Không một quản trị viên hợp pháp nào yêu cầu người chơi cung cấp mật khẩu. Minh cần từ chối, không trả lời và báo cho bố mẹ ngay.",
              "hint": "Không gửi bất kỳ thông tin đăng nhập nào và hãy báo ngay cho bố mẹ."
            }
          ]
        },
        {
          "id": 3,
          "name": "Vùng 3: Kho Lưu Trữ Cá Nhân",
          "shortName": "Quyền Riêng Tư",
          "topic": "Bảo vệ dữ liệu cá nhân và quyền riêng tư",
          "themeColor": "#0d9488",
          "background": "assets/backgrounds/vung-3.svg",
          "reward": {
            "id": "ao_giap",
            "name": "Áo giáp",
            "icon": "🛡️",
            "desc": "Bảo vệ danh tính số. Dưới 32 điểm: Vùng 4 sẽ có thêm 1 tin nhắn quấy rối (không tính điểm)."
          },
          "linkageRule": "Thưởng Áo giáp. Dưới 32 điểm: Vùng 4 có thêm 1 tin nhắn quấy rối, không tính điểm.",
          "missions": [
            {
              "id": "TH-R3-M1",
              "order": 1,
              "isBoss": false,
              "type": "drag_sort",
              "title": "Câu 9 • Kéo thả phân loại",
              "scenario": "Kéo thả các thông tin sau vào đúng nhóm Thông tin cá nhân cần bảo vệ hoặc Thông tin không định danh cá nhân:",
              "zones": [
                {
                  "id": "private",
                  "label": "Thông tin cá nhân cần bảo vệ"
                },
                {
                  "id": "public",
                  "label": "Thông tin không định danh cá nhân"
                }
              ],
              "items": [
                {
                  "id": "i1",
                  "text": "Họ tên và ngày sinh",
                  "zone": "private"
                },
                {
                  "id": "i2",
                  "text": "Tên một loài hoa em thích",
                  "zone": "public"
                },
                {
                  "id": "i3",
                  "text": "Địa chỉ nhà và số điện thoại",
                  "zone": "private"
                },
                {
                  "id": "i4",
                  "text": "Tên nhân vật trong truyện cổ tích",
                  "zone": "public"
                }
              ],
              "explanation": "Họ tên, ngày sinh, địa chỉ nhà và số điện thoại là thông tin định danh cá nhân, cần giữ kín khi tham gia môi trường số.",
              "hint": "Những thông tin giúp người khác tìm ra em ở ngoài đời cần được bảo vệ."
            },
            {
              "id": "TH-R3-M2",
              "order": 2,
              "isBoss": false,
              "type": "multi_select",
              "title": "Câu 10 • Chọn nhiều đáp án",
              "scenario": "Chọn tất cả những hình ảnh em KHÔNG NÊN đăng công khai trên mạng:",
              "options": [
                {
                  "id": "a",
                  "text": "Bức tranh phong cảnh em tự vẽ.",
                  "correct": false
                },
                {
                  "id": "b",
                  "text": "Ảnh chụp biển tên trường và lớp của em.",
                  "correct": true
                },
                {
                  "id": "c",
                  "text": "Ảnh chụp số nhà, địa chỉ nhà của em.",
                  "correct": true
                },
                {
                  "id": "d",
                  "text": "Ảnh một bông hoa trong công viên.",
                  "correct": false
                }
              ],
              "explanation": "Ảnh có tên trường, lớp hoặc địa chỉ nhà có thể giúp người xấu biết chính xác nơi em học tập và sinh sống.",
              "hint": "Tránh đăng những bức ảnh tiết lộ nơi em học và nơi em ở."
            },
            {
              "id": "TH-R3-M3",
              "order": 3,
              "isBoss": false,
              "type": "mcq",
              "title": "Câu 11 • Trắc nghiệm",
              "scenario": "Vì sao em cần hỏi ý kiến bố mẹ trước khi điền thông tin cá nhân vào một trang web hoặc ứng dụng mới?",
              "options": [
                {
                  "id": "a",
                  "text": "Vì bố mẹ biết trang web đó có an toàn và đáng tin cậy hay không",
                  "correct": true
                },
                {
                  "id": "b",
                  "text": "Vì bố mẹ gõ bàn phím nhanh hơn em",
                  "correct": false
                },
                {
                  "id": "c",
                  "text": "Vì trang web chỉ nhận thông tin từ người lớn",
                  "correct": false
                }
              ],
              "explanation": "Người lớn sẽ giúp kiểm tra độ tin cậy và chính sách quyền riêng tư của dịch vụ số để bảo vệ dữ liệu của em.",
              "hint": "Bố mẹ có kinh nghiệm kiểm tra độ an toàn của trang web."
            },
            {
              "id": "TH-R3-M4",
              "order": 4,
              "isBoss": true,
              "timeLimit": 60,
              "type": "drag_sort",
              "title": "Câu 12 • TRÙM BÓNG ĐEN",
              "scenario": "Khi đăng ký trò chơi đố vui học tập, màn hình hỏi \"Tên hiển thị của bạn là gì?\". Kéo thả các tên hiển thị sau vào đúng nhóm An toàn hoặc Không an toàn cho bạn Lan:",
              "zones": [
                {
                  "id": "safe",
                  "label": "An toàn (nên chọn)"
                },
                {
                  "id": "unsafe",
                  "label": "Không an toàn (không nên chọn)"
                }
              ],
              "items": [
                {
                  "id": "i1",
                  "text": "NguyenThiLan_Lop4A_TruongKimDong",
                  "zone": "unsafe"
                },
                {
                  "id": "i2",
                  "text": "Lan_0912345678",
                  "zone": "unsafe"
                },
                {
                  "id": "i3",
                  "text": "ThoTrangHamHoc",
                  "zone": "safe"
                },
                {
                  "id": "i4",
                  "text": "MeoConVuiVe",
                  "zone": "safe"
                }
              ],
              "explanation": "Sử dụng biệt danh vui vẻ, không chứa họ tên đầy đủ, số điện thoại hay địa chỉ giúp bảo vệ danh tính cá nhân trên mạng.",
              "hint": "Biệt danh an toàn không chứa họ tên thật, lớp, trường hay số điện thoại."
            }
          ]
        },
        {
          "id": 4,
          "name": "Vùng 4: Quảng Trường Giao Tiếp",
          "shortName": "Ứng Xử Mạng",
          "topic": "Ứng xử trên mạng",
          "themeColor": "#7c3aed",
          "background": "assets/backgrounds/vung-4.svg",
          "reward": {
            "id": "dong_minh",
            "name": "Đồng minh",
            "icon": "🤝",
            "desc": "Người bạn đồng hành tin cậy: cho phép dùng gợi ý 1 lần ở Vùng 5."
          },
          "linkageRule": "Thưởng Đồng minh: dùng gợi ý 1 lần ở Vùng 5.",
          "harassmentEvent": {
            "sender": "Tài khoản ẩn danh (Bóng Đen)",
            "message": "Này! Sao trả lời chậm thế? Không dám cãi lại à? Để tôi chụp ảnh chế tung lên nhóm cho mọi người cười nhé!",
            "options": [
              {
                "id": "h1",
                "text": "Không đôi co, chụp màn hình lưu bằng chứng, chặn tài khoản và báo ngay cho thầy cô/gia đình.",
                "safe": true
              },
              {
                "id": "h2",
                "text": "Nhắn tin chửi lại thật nặng để không bị bắt nạt.",
                "safe": false
              },
              {
                "id": "h3",
                "text": "Im lặng xóa hết tin nhắn và tự chịu đựng một mình.",
                "safe": false
              }
            ],
            "feedbackSafe": "Rất tỉnh táo! Không đôi co, lưu bằng chứng, chặn và báo người lớn là cách xử lý an toàn nhất trước tin nhắn quấy rối (sự kiện này không tính điểm).",
            "feedbackUnsafe": "Cẩn thận nhé! Trả đũa hoặc xóa bằng chứng đều khiến tình huống tệ hơn. Hãy nhớ: Không trả lời, lưu bằng chứng, chặn và báo người lớn (sự kiện này không tính điểm)."
          },
          "missions": [
            {
              "id": "TH-R4-M1",
              "order": 1,
              "isBoss": false,
              "type": "drag_sort",
              "title": "Câu 13 • Kéo thả phân loại",
              "scenario": "Kéo thả các hành vi sau vào đúng nhóm Bắt nạt trên mạng hoặc Ứng xử thân thiện:",
              "zones": [
                {
                  "id": "bully",
                  "label": "Bắt nạt trên mạng"
                },
                {
                  "id": "kind",
                  "label": "Ứng xử thân thiện"
                }
              ],
              "items": [
                {
                  "id": "i1",
                  "text": "Khen tranh vẽ của bạn rất đẹp",
                  "zone": "kind"
                },
                {
                  "id": "i2",
                  "text": "Nhắn tin trêu chọc, xúc phạm bạn nhiều lần trên nhóm chat",
                  "zone": "bully"
                },
                {
                  "id": "i3",
                  "text": "Nói xấu, bôi nhọ bạn trên mạng xã hội",
                  "zone": "bully"
                },
                {
                  "id": "i4",
                  "text": "Nhắc bạn nhớ làm bài tập nhóm",
                  "zone": "kind"
                }
              ],
              "explanation": "Bắt nạt trên mạng là hành vi cố ý đe dọa, xúc phạm, làm tổn thương tinh thần người khác qua tin nhắn, Internet hoặc mạng xã hội.",
              "hint": "Hành vi làm tổn thương, xúc phạm bạn thuộc nhóm bắt nạt trên mạng."
            },
            {
              "id": "TH-R4-M2",
              "order": 2,
              "isBoss": false,
              "type": "multi_select",
              "title": "Câu 14 • Chọn nhiều đáp án",
              "scenario": "Chọn tất cả các cách nhắn tin thể hiện sự lễ phép khi em hỏi bài thầy cô giáo trên ứng dụng học tập:",
              "options": [
                {
                  "id": "a",
                  "text": "Có lời chào hỏi lịch sự ở đầu tin nhắn.",
                  "correct": true
                },
                {
                  "id": "b",
                  "text": "Viết trống không, ngắn gọn cho nhanh.",
                  "correct": false
                },
                {
                  "id": "c",
                  "text": "Trình bày rõ câu hỏi và gửi lời cảm ơn thầy cô.",
                  "correct": true
                },
                {
                  "id": "d",
                  "text": "Viết toàn bộ tin nhắn bằng chữ IN HOA.",
                  "correct": false
                }
              ],
              "explanation": "Nghi thức số yêu cầu giao tiếp lịch sự, lễ phép và phù hợp với từng đối tượng, đặc biệt là với thầy cô và người lớn.",
              "hint": "Luôn có lời chào và lời cảm ơn, tránh viết trống không hay viết toàn chữ IN HOA."
            },
            {
              "id": "TH-R4-M3",
              "order": 3,
              "isBoss": false,
              "type": "true_false",
              "title": "Câu 15 • Đúng / Sai",
              "scenario": "Chọn Đúng hoặc Sai cho các lý do giải thích vì sao em không nên viết bình luận chê bai ngoại hình hoặc chế ảnh trêu đùa bạn trên mạng:",
              "statements": [
                {
                  "id": "s1",
                  "text": "Lời nói trên mạng vẫn có thể làm bạn buồn và tổn thương tinh thần.",
                  "correct": true
                },
                {
                  "id": "s2",
                  "text": "Hành động đó có thể làm ảnh hưởng xấu đến danh tiếng của bạn.",
                  "correct": true
                },
                {
                  "id": "s3",
                  "text": "Bình luận chê bai làm tốn nhiều dung lượng mạng hơn bình luận khen ngợi.",
                  "correct": false
                }
              ],
              "explanation": "Giao tiếp trên môi trường số tác động thật đến cảm xúc và sức khỏe tinh thần của người khác, cần tôn trọng bạn bè như ngoài đời thực.",
              "hint": "Tác hại nằm ở cảm xúc và danh tiếng của bạn, không phải dung lượng mạng."
            },
            {
              "id": "TH-R4-M4",
              "order": 4,
              "isBoss": true,
              "timeLimit": 60,
              "type": "order_steps",
              "title": "Câu 16 • TRÙM BÓNG ĐEN (Sắp xếp)",
              "scenario": "Bạn Nam bị một tài khoản lạ nhắn tin chửi mắng, dọa nạt trong lúc chơi game. Sắp xếp các bước xử lý an toàn sau theo đúng thứ tự:",
              "steps": [
                {
                  "id": "st1",
                  "text": "Không trả lời hay đôi co lại với tài khoản đó."
                },
                {
                  "id": "st2",
                  "text": "Chụp lại màn hình tin nhắn để lưu làm bằng chứng."
                },
                {
                  "id": "st3",
                  "text": "Chặn (block) tài khoản lạ đó."
                },
                {
                  "id": "st4",
                  "text": "Báo ngay cho bố mẹ hoặc thầy cô biết sự việc."
                }
              ],
              "explanation": "Khi gặp bắt nạt trên mạng, cách an toàn nhất là không đôi co, lưu lại bằng chứng, chặn tài khoản xấu và tìm sự giúp đỡ từ người lớn.",
              "hint": "Trình tự: Không trả lời → Lưu bằng chứng → Chặn → Báo người lớn."
            }
          ]
        },
        {
          "id": 5,
          "name": "Vùng 5: Thư Viện Sáng Tạo",
          "shortName": "Bản Quyền Số",
          "topic": "Bản quyền số",
          "themeColor": "#ca8a04",
          "background": "assets/backgrounds/vung-5.svg",
          "reward": {
            "id": "huy_hieu",
            "name": "Huy hiệu Vệ binh số",
            "icon": "🏅",
            "desc": "Danh hiệu cao quý dành cho người hoàn thành cả 5 vùng cùng Bin!"
          },
          "linkageRule": "Thưởng Huy hiệu Vệ binh số và mở khóa Giấy chứng nhận.",
          "missions": [
            {
              "id": "TH-R5-M1",
              "order": 1,
              "isBoss": false,
              "type": "mcq",
              "title": "Câu 17 • Trắc nghiệm",
              "scenario": "\"Bản quyền\" đối với một bức tranh vẽ hoặc bài thơ đăng trên mạng có nghĩa là gì?",
              "options": [
                {
                  "id": "a",
                  "text": "Ai cũng có thể nhận mình là tác giả",
                  "correct": false
                },
                {
                  "id": "b",
                  "text": "Quyền của người đã sáng tạo ra tác phẩm đó",
                  "correct": true
                },
                {
                  "id": "c",
                  "text": "Tác phẩm đó không bao giờ được chia sẻ",
                  "correct": false
                }
              ],
              "explanation": "Bản quyền bảo vệ quyền lợi hợp pháp của tác giả – người đã bỏ công sức sáng tạo ra nội dung số đó.",
              "hint": "Bản quyền gắn liền với người đã sáng tạo ra tác phẩm."
            },
            {
              "id": "TH-R5-M2",
              "order": 2,
              "isBoss": false,
              "type": "match_columns",
              "title": "Câu 18 • Nối cột",
              "scenario": "Nối mỗi hành động ở Cột A với đánh giá phù hợp ở Cột B khi em lấy một bức ảnh đẹp từ Internet để chèn vào bài thuyết trình:",
              "leftItems": [
                {
                  "id": "l1",
                  "text": "Ghi rõ nguồn hoặc tên tác giả của bức ảnh.",
                  "matchId": "r1"
                },
                {
                  "id": "l2",
                  "text": "Xóa tên tác giả trên ảnh đi cho đẹp.",
                  "matchId": "r2"
                },
                {
                  "id": "l3",
                  "text": "Nói với cả lớp là ảnh do em tự chụp.",
                  "matchId": "r2"
                }
              ],
              "rightItems": [
                {
                  "id": "r1",
                  "text": "Tôn trọng bản quyền và trung thực."
                },
                {
                  "id": "r2",
                  "text": "Vi phạm bản quyền và thiếu trung thực."
                }
              ],
              "allowReuseB": true,
              "explanation": "Ghi chú nguồn và tên tác giả là quy tắc cơ bản thể hiện sự trung thực và tôn trọng bản quyền nội dung số.",
              "hint": "Chỉ hành động ghi rõ nguồn/tên tác giả là tôn trọng bản quyền."
            },
            {
              "id": "TH-R5-M3",
              "order": 3,
              "isBoss": false,
              "type": "multi_select",
              "title": "Câu 19 • Chọn nhiều đáp án",
              "scenario": "Chọn tất cả các lý do giải thích vì sao em không nên sao chép nguyên văn bài văn mẫu trên mạng rồi nộp cho cô giáo như bài tự làm của mình:",
              "options": [
                {
                  "id": "a",
                  "text": "Làm vậy là thiếu trung thực và là hành vi đạo văn.",
                  "correct": true
                },
                {
                  "id": "b",
                  "text": "Vi phạm bản quyền của người đã viết bài văn đó.",
                  "correct": true
                },
                {
                  "id": "c",
                  "text": "Em sẽ không tự rèn luyện được tư duy và không tiến bộ.",
                  "correct": true
                },
                {
                  "id": "d",
                  "text": "Vì chữ trên mạng có phông chữ khác với vở viết.",
                  "correct": false
                }
              ],
              "explanation": "Tự viết bài giúp em rèn luyện tư duy; sao chép bài người khác là hành vi đạo văn và không tôn trọng quyền tác giả.",
              "hint": "Có 3 lý do đúng liên quan đến trung thực, bản quyền và sự tiến bộ."
            },
            {
              "id": "TH-R5-M4",
              "order": 4,
              "isBoss": true,
              "timeLimit": 60,
              "type": "drag_sort",
              "title": "Câu 20 • TRÙM BÓNG ĐEN",
              "scenario": "Nhóm của Hoa muốn dùng một đoạn nhạc nền cho video giới thiệu lớp học. Kéo thả các lựa chọn sau vào đúng nhóm Đúng quy định bản quyền hoặc Vi phạm bản quyền:",
              "zones": [
                {
                  "id": "valid",
                  "label": "Đúng quy định bản quyền"
                },
                {
                  "id": "invalid",
                  "label": "Vi phạm bản quyền"
                }
              ],
              "items": [
                {
                  "id": "i1",
                  "text": "Tải lậu một bài hát có bản quyền từ trang web không rõ nguồn gốc",
                  "zone": "invalid"
                },
                {
                  "id": "i2",
                  "text": "Chọn bản nhạc trong thư viện âm thanh miễn phí cho phép dùng cho học tập và ghi nguồn",
                  "zone": "valid"
                },
                {
                  "id": "i3",
                  "text": "Lấy nhạc của kênh khác mà không xin phép và không ghi nguồn",
                  "zone": "invalid"
                }
              ],
              "explanation": "Sử dụng tài nguyên miễn phí có giấy phép cho phép sử dụng và ghi rõ nguồn là cách làm đúng quy định về bản quyền số.",
              "hint": "Nhạc miễn phí có giấy phép học tập kèm ghi nguồn mới đúng quy định."
            }
          ]
        }
      ]
    },
    "thcs": {
      "id": "thcs",
      "name": "THCS",
      "sampleClass": "8A1",
      "certHeader": "CHƯƠNG TRÌNH GIÁO DỤC CÔNG DÂN SỐ — CẤP THCS",
      "regions": [
        {
          "id": 1,
          "name": "Vùng 1: Pháo Đài Mật Khẩu",
          "shortName": "Mật Khẩu",
          "topic": "Mật khẩu và bảo vệ thiết bị",
          "themeColor": "#2563eb",
          "background": "assets/backgrounds/vung-1.svg",
          "reward": {
            "id": "chia_khoa",
            "name": "Chìa khóa",
            "icon": "🗝️",
            "desc": "Mở khóa hành trình bảo mật. Đạt từ 32 điểm để giữ đủ 3 khiên ở Vùng 2."
          },
          "linkageRule": "Thưởng Chìa khóa. Dưới 32 điểm: Vùng 2 chỉ có 2 khiên.",
          "missions": [
            {
              "id": "THCS-R1-M1",
              "order": 1,
              "isBoss": false,
              "type": "fill_blank",
              "title": "Câu 21 • Kéo thả điền từ",
              "scenario": "Kéo thả cụm từ thích hợp vào chỗ trống để hoàn thiện định nghĩa về Xác thực hai yếu tố (2FA):",
              "template": "Xác thực hai yếu tố (2FA) là việc sử dụng {{0}} kết hợp thêm một bước xác minh thứ hai như {{1}}, giúp ngăn kẻ xấu {{2}} ngay cả khi chúng biết mật khẩu của bạn.",
              "blanks": [
                "mật khẩu",
                "mã OTP hoặc ứng dụng xác thực",
                "truy cập trái phép"
              ],
              "wordBank": [
                "mật khẩu",
                "mã OTP hoặc ứng dụng xác thực",
                "truy cập trái phép",
                "hai lần liên tiếp"
              ],
              "explanation": "Xác thực hai yếu tố tạo thêm lớp bảo vệ thứ hai, giúp ngăn kẻ xấu truy cập ngay cả khi chúng biết mật khẩu của bạn.",
              "hint": "2FA kết hợp mật khẩu với mã OTP/ứng dụng xác thực để ngăn truy cập trái phép."
            },
            {
              "id": "THCS-R1-M2",
              "order": 2,
              "isBoss": false,
              "type": "multi_select",
              "title": "Câu 22 • Chọn nhiều đáp án",
              "scenario": "Chọn tất cả các biện pháp giúp bảo vệ thiết bị số khỏi phần mềm độc hại:",
              "options": [
                {
                  "id": "a",
                  "text": "Cập nhật hệ điều hành và ứng dụng thường xuyên.",
                  "correct": true
                },
                {
                  "id": "b",
                  "text": "Chỉ tải phần mềm từ kho ứng dụng và nguồn chính thức.",
                  "correct": true
                },
                {
                  "id": "c",
                  "text": "Tải ứng dụng bẻ khóa (crack) từ các trang web không rõ nguồn gốc.",
                  "correct": false
                },
                {
                  "id": "d",
                  "text": "Cắm mọi USB nhặt được vào máy tính để kiểm tra nội dung.",
                  "correct": false
                }
              ],
              "explanation": "Cập nhật phần mềm giúp vá các lỗ hổng bảo mật, còn tải ứng dụng từ kho chính thức giúp giảm nguy cơ nhiễm mã độc.",
              "hint": "Tránh phần mềm bẻ khóa và USB lạ; ưu tiên cập nhật và nguồn chính thức."
            },
            {
              "id": "THCS-R1-M3",
              "order": 3,
              "isBoss": false,
              "type": "mcq",
              "title": "Câu 23 • Trắc nghiệm",
              "scenario": "Vì sao không nên dùng chung một mật khẩu cho cả email, mạng xã hội và tài khoản học tập?",
              "options": [
                {
                  "id": "a",
                  "text": "Vì các trang web không cho phép đặt mật khẩu giống nhau",
                  "correct": false
                },
                {
                  "id": "b",
                  "text": "Vì nếu một tài khoản bị lộ mật khẩu, kẻ xấu có thể dễ dàng chiếm đoạt tất cả các tài khoản còn lại",
                  "correct": true
                },
                {
                  "id": "c",
                  "text": "Vì dùng chung mật khẩu sẽ làm giảm tốc độ Internet",
                  "correct": false
                },
                {
                  "id": "d",
                  "text": "Vì mật khẩu giống nhau sẽ tự động hết hạn sau một tuần",
                  "correct": false
                }
              ],
              "explanation": "Dùng mật khẩu riêng biệt cho từng dịch vụ giúp cô lập rủi ro, tránh hiệu ứng dây chuyền khi một dịch vụ bị rò rỉ dữ liệu.",
              "hint": "Nghĩ đến hậu quả dây chuyền khi 1 tài khoản bị lộ mật khẩu."
            },
            {
              "id": "THCS-R1-M4",
              "order": 4,
              "isBoss": true,
              "timeLimit": 60,
              "type": "order_steps",
              "title": "Câu 24 • TRÙM BÓNG ĐEN (Sắp xếp)",
              "scenario": "Huy nhận được email thông báo có thiết bị lạ vừa đăng nhập vào tài khoản mạng xã hội của mình tại một tỉnh khác. Sắp xếp các hành động Huy nên thực hiện theo đúng thứ tự ưu tiên:",
              "steps": [
                {
                  "id": "st1",
                  "text": "Đổi ngay mật khẩu mới mạnh hơn."
                },
                {
                  "id": "st2",
                  "text": "Đăng xuất khỏi tất cả các thiết bị lạ đang đăng nhập."
                },
                {
                  "id": "st3",
                  "text": "Bật tính năng xác thực hai yếu tố (2FA)."
                }
              ],
              "explanation": "Khi nghi ngờ bị truy cập trái phép, cần đổi mật khẩu ngay, ngắt phiên đăng nhập từ thiết bị lạ và kích hoạt 2FA để khóa chặt tài khoản.",
              "hint": "Thứ tự chuẩn: Đổi mật khẩu → Đăng xuất thiết bị lạ → Bật 2FA."
            }
          ]
        },
        {
          "id": 2,
          "name": "Vùng 2: Chợ Tin Giả",
          "shortName": "Chống Lừa Đảo",
          "topic": "Phòng tránh lừa đảo trực tuyến",
          "themeColor": "#ea580c",
          "background": "assets/backgrounds/vung-2.svg",
          "reward": {
            "id": "kinh_soi",
            "name": "Kính soi",
            "icon": "🔍",
            "desc": "Vật phẩm soi manh mối: cho phép dùng gợi ý 1 lần ở Vùng 3."
          },
          "linkageRule": "Thưởng Kính soi: dùng gợi ý 1 lần ở Vùng 3.",
          "missions": [
            {
              "id": "THCS-R2-M1",
              "order": 1,
              "isBoss": false,
              "type": "match_columns",
              "title": "Câu 25 • Nối cột",
              "scenario": "Nối mỗi khái niệm ở Cột A với ý nghĩa đúng ở Cột B:",
              "leftItems": [
                {
                  "id": "l1",
                  "text": "Tấn công giả mạo (Phishing)",
                  "matchId": "r3"
                },
                {
                  "id": "l2",
                  "text": "Sao lưu dữ liệu (Backup)",
                  "matchId": "r1"
                },
                {
                  "id": "l3",
                  "text": "Mã hóa dữ liệu (Encryption)",
                  "matchId": "r2"
                }
              ],
              "rightItems": [
                {
                  "id": "r1",
                  "text": "Tạo bản dự phòng dữ liệu để khôi phục khi gặp sự cố."
                },
                {
                  "id": "r2",
                  "text": "Chuyển dữ liệu sang dạng mã bảo vệ để người không có khóa không đọc được."
                },
                {
                  "id": "r3",
                  "text": "Giả mạo tin nhắn, email hoặc trang web của tổ chức uy tín để đánh cắp thông tin đăng nhập, mã OTP."
                }
              ],
              "allowReuseB": false,
              "explanation": "Phishing là kỹ thuật kẻ xấu giả danh ngân hàng, nhà trường hoặc mạng xã hội để lừa người dùng tự nhập mật khẩu hoặc mã OTP.",
              "hint": "Phishing là giả mạo, Backup là sao lưu dự phòng, Encryption là mã hóa."
            },
            {
              "id": "THCS-R2-M2",
              "order": 2,
              "isBoss": false,
              "type": "multi_select",
              "title": "Câu 26 • Chọn nhiều đáp án",
              "scenario": "Chọn tất cả các dấu hiệu thường thấy ở một đường link giả mạo (lừa đảo):",
              "options": [
                {
                  "id": "a",
                  "text": "Địa chỉ tên miền bị viết sai chính tả nhẹ (ví dụ: faceb00k-login.xyz).",
                  "correct": true
                },
                {
                  "id": "b",
                  "text": "Nội dung thúc giục hành động khẩn cấp (ví dụ: \"tài khoản sắp bị khóa sau 5 phút\").",
                  "correct": true
                },
                {
                  "id": "c",
                  "text": "Đường link dẫn đến trang thông tin chính thức của nhà trường hoặc Bộ GD&ĐT.",
                  "correct": false
                },
                {
                  "id": "d",
                  "text": "Yêu cầu nhập mật khẩu hoặc mã OTP trên một trang web lạ.",
                  "correct": true
                }
              ],
              "explanation": "Kẻ lừa đảo thường tạo tên miền gần giống trang thật kèm nội dung hối thúc để nạn nhân mất cảnh giác và nhập thông tin đăng nhập, mã OTP.",
              "hint": "Có 3 dấu hiệu cảnh báo: tên miền sai lệch, hối thúc gấp gáp, đòi mật khẩu/OTP."
            },
            {
              "id": "THCS-R2-M3",
              "order": 3,
              "isBoss": false,
              "type": "mcq",
              "title": "Câu 27 • Trắc nghiệm",
              "scenario": "Vì sao tin nhắn mượn tiền từ tài khoản mạng xã hội của người thân hoặc bạn bè vẫn cần được kiểm chứng trước khi chuyển tiền?",
              "options": [
                {
                  "id": "a",
                  "text": "Vì tài khoản của họ có thể đã bị kẻ xấu chiếm đoạt (hack) để đi lừa đảo người quen",
                  "correct": true
                },
                {
                  "id": "b",
                  "text": "Vì mạng xã hội không cho phép nhắn tin về tiền bạc",
                  "correct": false
                },
                {
                  "id": "c",
                  "text": "Vì người thân thường không thích nhắn tin",
                  "correct": false
                },
                {
                  "id": "d",
                  "text": "Vì tin nhắn có thể bị gửi nhầm sang người khác do lỗi mạng",
                  "correct": false
                }
              ],
              "explanation": "Chiếm quyền tài khoản rồi nhắn tin vay tiền người thân là kịch bản lừa đảo rất phổ biến; cần gọi điện thoại trực tiếp để xác minh.",
              "hint": "Tài khoản quen chưa chắc do chính người quen đang sử dụng."
            },
            {
              "id": "THCS-R2-M4",
              "order": 4,
              "isBoss": true,
              "timeLimit": 60,
              "type": "drag_sort",
              "title": "Câu 28 • TRÙM BÓNG ĐEN",
              "scenario": "Trang nhận được tin nhắn từ Facebook bạn thân nhờ \"bình chọn thi vẽ tranh\" kèm link lạ đòi đăng nhập Facebook và nhập mã OTP. Kéo thả các hành động sau vào đúng nhóm Trang nên làm hoặc Trang không nên làm:",
              "zones": [
                {
                  "id": "do",
                  "label": "Trang nên làm"
                },
                {
                  "id": "dont",
                  "label": "Trang không nên làm"
                }
              ],
              "items": [
                {
                  "id": "i1",
                  "text": "Không bấm vào đường link lạ",
                  "zone": "do"
                },
                {
                  "id": "i2",
                  "text": "Nhập tài khoản Facebook nhưng không nhập mã OTP",
                  "zone": "dont"
                },
                {
                  "id": "i3",
                  "text": "Gọi điện trực tiếp cho bạn thân để kiểm tra và cảnh báo nguy cơ bị hack",
                  "zone": "do"
                },
                {
                  "id": "i4",
                  "text": "Chia sẻ đường link vào nhóm lớp để mọi người cùng bình chọn",
                  "zone": "dont"
                }
              ],
              "explanation": "Không có cuộc thi hợp pháp nào yêu cầu đăng nhập Facebook qua trang web lạ kèm mã OTP. Trang cần dừng lại và gọi xác minh trực tiếp.",
              "hint": "Tuyệt đối không bấm link, không nhập tài khoản và không phát tán link."
            }
          ]
        },
        {
          "id": 3,
          "name": "Vùng 3: Kho Lưu Trữ Cá Nhân",
          "shortName": "Quyền Riêng Tư",
          "topic": "Bảo vệ dữ liệu cá nhân và quyền riêng tư",
          "themeColor": "#0d9488",
          "background": "assets/backgrounds/vung-3.svg",
          "reward": {
            "id": "ao_giap",
            "name": "Áo giáp",
            "icon": "🛡️",
            "desc": "Bảo vệ danh tính số. Dưới 32 điểm: Vùng 4 sẽ có thêm 1 tin nhắn quấy rối (không tính điểm)."
          },
          "linkageRule": "Thưởng Áo giáp. Dưới 32 điểm: Vùng 4 có thêm 1 tin nhắn quấy rối, không tính điểm.",
          "missions": [
            {
              "id": "THCS-R3-M1",
              "order": 1,
              "isBoss": false,
              "type": "match_columns",
              "title": "Câu 29 • Nối cột",
              "scenario": "Nối mỗi khái niệm ở Cột A với định nghĩa đúng ở Cột B:",
              "leftItems": [
                {
                  "id": "l1",
                  "text": "Chính sách Quyền riêng tư (Privacy Policy)",
                  "matchId": "r2"
                },
                {
                  "id": "l2",
                  "text": "Dấu chân số (Digital Footprint)",
                  "matchId": "r1"
                }
              ],
              "rightItems": [
                {
                  "id": "r1",
                  "text": "Tập hợp các dữ liệu, lịch sử truy cập, bình luận, hình ảnh mà người dùng để lại khi hoạt động trên môi trường số."
                },
                {
                  "id": "r2",
                  "text": "Văn bản thông báo cách dịch vụ số thu thập, sử dụng, lưu trữ và bảo vệ dữ liệu cá nhân của người dùng."
                }
              ],
              "allowReuseB": false,
              "explanation": "Chính sách Quyền riêng tư cho biết dịch vụ xử lý dữ liệu cá nhân như thế nào, còn dấu chân số là toàn bộ dấu vết người dùng để lại trên môi trường mạng.",
              "hint": "Chính sách là văn bản quy định cách thu thập dữ liệu; Dấu chân số là dấu vết hoạt động."
            },
            {
              "id": "THCS-R3-M2",
              "order": 2,
              "isBoss": false,
              "type": "multi_select",
              "title": "Câu 30 • Chọn nhiều đáp án",
              "scenario": "Chọn tất cả những hoạt động sau góp phần tạo nên \"Dấu chân số\" (Digital Footprint) của một người dùng trên mạng:",
              "options": [
                {
                  "id": "a",
                  "text": "Các bài đăng và hình ảnh đã chia sẻ.",
                  "correct": true
                },
                {
                  "id": "b",
                  "text": "Lịch sử truy cập trang web và tìm kiếm.",
                  "correct": true
                },
                {
                  "id": "c",
                  "text": "Các bình luận và lượt thích trên mạng xã hội.",
                  "correct": true
                },
                {
                  "id": "d",
                  "text": "Số bước chân hiển thị trên máy chạy bộ không kết nối mạng.",
                  "correct": false
                }
              ],
              "explanation": "Mọi bài đăng, bình luận, lượt thích hay lịch sử hoạt động trên mạng đều tạo thành dấu chân số và có thể tồn tại lâu dài.",
              "hint": "Chỉ những hoạt động trên môi trường mạng mới tạo nên dấu chân số."
            },
            {
              "id": "THCS-R3-M3",
              "order": 3,
              "isBoss": false,
              "type": "drag_sort",
              "title": "Câu 31 • Kéo thả phân loại",
              "scenario": "Khi cài đặt một ứng dụng đèn pin trên điện thoại, ứng dụng yêu cầu các quyền truy cập sau. Kéo thả từng quyền vào nhóm Cần thiết hoặc Không cần thiết (nguy cơ thu thập dữ liệu trái phép):",
              "zones": [
                {
                  "id": "need",
                  "label": "Cần thiết"
                },
                {
                  "id": "risk",
                  "label": "Không cần thiết (nguy cơ thu thập dữ liệu)"
                }
              ],
              "items": [
                {
                  "id": "i1",
                  "text": "Quyền bật/tắt đèn flash",
                  "zone": "need"
                },
                {
                  "id": "i2",
                  "text": "Quyền truy cập Danh bạ",
                  "zone": "risk"
                },
                {
                  "id": "i3",
                  "text": "Quyền đọc Tin nhắn",
                  "zone": "risk"
                },
                {
                  "id": "i4",
                  "text": "Quyền truy cập Vị trí",
                  "zone": "risk"
                }
              ],
              "explanation": "Chỉ nên cấp những quyền thực sự cần thiết cho chức năng của ứng dụng để hạn chế việc bị thu thập dữ liệu cá nhân quá mức.",
              "hint": "Đèn pin chỉ cần điều khiển đèn flash, không cần danh bạ, tin nhắn hay vị trí."
            },
            {
              "id": "THCS-R3-M4",
              "order": 4,
              "isBoss": true,
              "timeLimit": 60,
              "type": "multi_select",
              "title": "Câu 32 • TRÙM BÓNG ĐEN",
              "scenario": "Lớp 8A vừa chụp ảnh tập thể có cả các bạn không thích xuất hiện trên mạng xã hội. Chọn tất cả các cách xử lý tôn trọng quyền riêng tư mà Dũng nên làm trước khi đăng ảnh:",
              "options": [
                {
                  "id": "a",
                  "text": "Hỏi ý kiến các bạn trong ảnh trước khi đăng.",
                  "correct": true
                },
                {
                  "id": "b",
                  "text": "Điều chỉnh quyền riêng tư, chỉ chia sẻ trong nhóm kín của lớp nếu phù hợp.",
                  "correct": true
                },
                {
                  "id": "c",
                  "text": "Không gắn thẻ (tag) thông tin cá nhân của bạn khi chưa được đồng ý.",
                  "correct": true
                },
                {
                  "id": "d",
                  "text": "Đăng công khai lên các hội nhóm công cộng kèm địa chỉ trường để nhận nhiều lượt thích.",
                  "correct": false
                }
              ],
              "explanation": "Bảo vệ quyền riêng tư trong môi trường số không chỉ là bảo vệ bản thân mà còn tôn trọng quyền riêng tư và hình ảnh của người khác.",
              "hint": "Tôn trọng sự đồng ý của bạn bè và giới hạn phạm vi chia sẻ."
            }
          ]
        },
        {
          "id": 4,
          "name": "Vùng 4: Quảng Trường Giao Tiếp",
          "shortName": "Ứng Xử Mạng",
          "topic": "Ứng xử trên mạng",
          "themeColor": "#7c3aed",
          "background": "assets/backgrounds/vung-4.svg",
          "reward": {
            "id": "dong_minh",
            "name": "Đồng minh",
            "icon": "🤝",
            "desc": "Người bạn đồng hành tin cậy: cho phép dùng gợi ý 1 lần ở Vùng 5."
          },
          "linkageRule": "Thưởng Đồng minh: dùng gợi ý 1 lần ở Vùng 5.",
          "harassmentEvent": {
            "sender": "Tài khoản ẩn danh (Bóng Đen)",
            "message": "Này! Sao trả lời chậm thế? Không dám cãi lại à? Để tôi chụp ảnh chế tung lên nhóm cho mọi người cười nhé!",
            "options": [
              {
                "id": "h1",
                "text": "Không đôi co, chụp màn hình lưu bằng chứng, chặn tài khoản và báo ngay cho thầy cô/gia đình.",
                "safe": true
              },
              {
                "id": "h2",
                "text": "Nhắn tin chửi lại thật nặng để không bị bắt nạt.",
                "safe": false
              },
              {
                "id": "h3",
                "text": "Im lặng xóa hết tin nhắn và tự chịu đựng một mình.",
                "safe": false
              }
            ],
            "feedbackSafe": "Rất tỉnh táo! Không đôi co, lưu bằng chứng, chặn và báo người lớn là cách xử lý an toàn nhất trước tin nhắn quấy rối (sự kiện này không tính điểm).",
            "feedbackUnsafe": "Cẩn thận nhé! Trả đũa hoặc xóa bằng chứng đều khiến tình huống tệ hơn. Hãy nhớ: Không trả lời, lưu bằng chứng, chặn và báo người lớn (sự kiện này không tính điểm)."
          },
          "missions": [
            {
              "id": "THCS-R4-M1",
              "order": 1,
              "isBoss": false,
              "type": "mcq",
              "title": "Câu 33 • Trắc nghiệm",
              "scenario": "Nghi thức số (digital etiquette) là gì?",
              "options": [
                {
                  "id": "a",
                  "text": "Kỹ năng lắp ráp phần cứng máy tính",
                  "correct": false
                },
                {
                  "id": "b",
                  "text": "Tập hợp các quy tắc, chuẩn mực và hành vi ứng xử phù hợp trong môi trường số",
                  "correct": true
                },
                {
                  "id": "c",
                  "text": "Cách thiết kế giao diện website đẹp mắt",
                  "correct": false
                },
                {
                  "id": "d",
                  "text": "Quy trình cài đặt mạng Wi-Fi trong gia đình",
                  "correct": false
                }
              ],
              "explanation": "Nghi thức số bao gồm các chuẩn mực ứng xử văn minh, tôn trọng người khác khi giao tiếp qua Internet, mạng xã hội, email và nền tảng trực tuyến.",
              "hint": "Etiquette có nghĩa là phép lịch sự, quy tắc ứng xử."
            },
            {
              "id": "THCS-R4-M2",
              "order": 2,
              "isBoss": false,
              "type": "drag_sort",
              "title": "Câu 34 • Kéo thả phân loại",
              "scenario": "Kéo thả các hành động sau vào đúng nhóm Thể hiện trách nhiệm công dân số hoặc Thiếu trách nhiệm khi gặp một tin tức gây sốc trên mạng xã hội:",
              "zones": [
                {
                  "id": "resp",
                  "label": "Thể hiện trách nhiệm công dân số"
                },
                {
                  "id": "irresp",
                  "label": "Thiếu trách nhiệm"
                }
              ],
              "items": [
                {
                  "id": "i1",
                  "text": "Chia sẻ ngay lập tức để trở thành người đưa tin đầu tiên",
                  "zone": "irresp"
                },
                {
                  "id": "i2",
                  "text": "Kiểm chứng độ tin cậy của nguồn tin trên các trang báo chí hoặc cơ quan chính thống",
                  "zone": "resp"
                },
                {
                  "id": "i3",
                  "text": "Thêm lời bình luận phóng đại để thu hút chú ý",
                  "zone": "irresp"
                },
                {
                  "id": "i4",
                  "text": "Không chia sẻ nếu chưa xác định được tính xác thực của thông tin",
                  "zone": "resp"
                }
              ],
              "explanation": "Kiểm tra tính xác thực của thông tin trước khi chia sẻ giúp ngăn chặn tin giả và tránh gây hoang mang cho cộng đồng.",
              "hint": "Công dân số có trách nhiệm luôn kiểm chứng trước khi chia sẻ."
            },
            {
              "id": "THCS-R4-M3",
              "order": 3,
              "isBoss": false,
              "type": "true_false",
              "title": "Câu 35 • Đúng / Sai",
              "scenario": "Chọn Đúng hoặc Sai cho các nhận định về sự đa dạng văn hóa và thế hệ trong giao tiếp trực tuyến:",
              "statements": [
                {
                  "id": "s1",
                  "text": "Cùng một tiếng lóng hoặc biểu tượng cảm xúc có thể bị hiểu nhầm hoặc gây thiếu tôn trọng với người thuộc thế hệ hay nền văn hóa khác.",
                  "correct": true
                },
                {
                  "id": "s2",
                  "text": "Cần điều chỉnh ngôn từ, phong cách giao tiếp phù hợp với từng đối tượng để tránh xung đột không đáng có.",
                  "correct": true
                },
                {
                  "id": "s3",
                  "text": "Quy tắc ứng xử trên mạng chỉ áp dụng cho học sinh, không áp dụng cho người lớn.",
                  "correct": false
                }
              ],
              "explanation": "Nhận thức sự đa dạng văn hóa và thế hệ giúp điều chỉnh ngôn từ, phong cách giao tiếp phù hợp, tránh xung đột không đáng có.",
              "hint": "Quy tắc ứng xử áp dụng cho tất cả mọi người tham gia môi trường mạng."
            },
            {
              "id": "THCS-R4-M4",
              "order": 4,
              "isBoss": true,
              "timeLimit": 60,
              "type": "multi_select",
              "title": "Câu 36 • TRÙM BÓNG ĐEN",
              "scenario": "Trong nhóm chat của lớp, một vài bạn bắt đầu gửi ảnh chế và bình luận chế giễu bạn K. vì bạn trả lời sai trên lớp. Chọn tất cả các hành động ứng xử văn minh em nên thực hiện:",
              "options": [
                {
                  "id": "a",
                  "text": "Không tham gia chế giễu hay thả biểu tượng cười theo.",
                  "correct": true
                },
                {
                  "id": "b",
                  "text": "Lên tiếng nhắc nhở nhẹ nhàng để giữ sự tôn trọng trong nhóm.",
                  "correct": true
                },
                {
                  "id": "c",
                  "text": "Nhắn tin động viên bạn K. và báo giáo viên chủ nhiệm nếu hành vi tiếp diễn.",
                  "correct": true
                },
                {
                  "id": "d",
                  "text": "Chụp màn hình gửi sang nhóm lớp khác để bàn tán thêm.",
                  "correct": false
                }
              ],
              "explanation": "Không cổ vũ bắt nạt trên mạng, biết bảo vệ bạn bè và tìm sự hỗ trợ từ thầy cô là cách ứng xử văn minh và có trách nhiệm.",
              "hint": "Không tiếp tay chế giễu, hãy bảo vệ và động viên bạn K."
            }
          ]
        },
        {
          "id": 5,
          "name": "Vùng 5: Thư Viện Sáng Tạo",
          "shortName": "Bản Quyền Số",
          "topic": "Bản quyền số",
          "themeColor": "#ca8a04",
          "background": "assets/backgrounds/vung-5.svg",
          "reward": {
            "id": "huy_hieu",
            "name": "Huy hiệu Vệ binh số",
            "icon": "🏅",
            "desc": "Danh hiệu cao quý dành cho người hoàn thành cả 5 vùng cùng Bin!"
          },
          "linkageRule": "Thưởng Huy hiệu Vệ binh số và mở khóa Giấy chứng nhận.",
          "missions": [
            {
              "id": "THCS-R5-M1",
              "order": 1,
              "isBoss": false,
              "type": "mcq",
              "title": "Câu 37 • Trắc nghiệm",
              "scenario": "Ký hiệu © đi kèm tên tác giả và năm xuất bản trên một tài liệu số biểu thị điều gì?",
              "options": [
                {
                  "id": "a",
                  "text": "Tài liệu được phép sao chép và kinh doanh tự do",
                  "correct": false
                },
                {
                  "id": "b",
                  "text": "Tài liệu đang được bảo hộ bản quyền (Copyright)",
                  "correct": true
                },
                {
                  "id": "c",
                  "text": "Tài liệu đã hết hạn sử dụng",
                  "correct": false
                },
                {
                  "id": "d",
                  "text": "Tài liệu chỉ dành cho máy tính chạy hệ điều hành Windows",
                  "correct": false
                }
              ],
              "explanation": "Ký hiệu © (Copyright) cho biết tác phẩm được bảo hộ quyền tác giả; việc sao chép, chỉnh sửa hay phân phối cần tuân theo quy định bản quyền.",
              "hint": "Chữ C trong vòng tròn viết tắt của Copyright."
            },
            {
              "id": "THCS-R5-M2",
              "order": 2,
              "isBoss": false,
              "type": "multi_select",
              "title": "Câu 38 • Chọn nhiều đáp án",
              "scenario": "Chọn tất cả các yêu cầu đúng khi trích dẫn một đoạn số liệu từ trang web vào bài báo cáo môn Khoa học tự nhiên:",
              "options": [
                {
                  "id": "a",
                  "text": "Đặt trong ngoặc kép nếu trích nguyên văn, hoặc diễn đạt lại bằng lời của mình.",
                  "correct": true
                },
                {
                  "id": "b",
                  "text": "Ghi rõ tên tác giả/tổ chức, tiêu đề và đường dẫn nguồn.",
                  "correct": true
                },
                {
                  "id": "c",
                  "text": "Chỉ cần ghi chung chung là \"Nguồn: Google\".",
                  "correct": false
                },
                {
                  "id": "d",
                  "text": "Thay đổi vài từ rồi ghi tên mình là người nghiên cứu ra số liệu đó.",
                  "correct": false
                }
              ],
              "explanation": "Trích dẫn cụ thể tên tác giả/tổ chức và nguồn gốc tài liệu vừa đảm bảo tính khoa học, vừa tuân thủ quy tắc tôn trọng bản quyền.",
              "hint": "Google là công cụ tìm kiếm, không phải nguồn tác giả cụ thể."
            },
            {
              "id": "THCS-R5-M3",
              "order": 3,
              "isBoss": false,
              "type": "match_columns",
              "title": "Câu 39 • Nối cột",
              "scenario": "Nối mỗi loại bản quyền/giấy phép ở Cột A với đặc điểm tương ứng ở Cột B:",
              "leftItems": [
                {
                  "id": "l1",
                  "text": "Giấy phép Creative Commons (CC)",
                  "matchId": "r1"
                },
                {
                  "id": "l2",
                  "text": "Bảo lưu toàn bộ bản quyền (All Rights Reserved)",
                  "matchId": "r2"
                }
              ],
              "rightItems": [
                {
                  "id": "r1",
                  "text": "Cho phép người dùng sử dụng lại theo các điều kiện cụ thể tác giả đã công bố (như ghi công, phi thương mại) mà không cần xin phép từng lần."
                },
                {
                  "id": "r2",
                  "text": "Người dùng muốn sao chép, phân phối hoặc chỉnh sửa thường phải xin phép trực tiếp tác giả/chủ sở hữu (trừ các ngoại lệ theo luật định)."
                }
              ],
              "allowReuseB": false,
              "explanation": "Giấy phép Creative Commons giúp tác giả chia sẻ tác phẩm linh hoạt hơn, nhưng người dùng vẫn phải tuân thủ đúng điều kiện đi kèm (ví dụ CC BY yêu cầu ghi công).",
              "hint": "CC là giấy phép chia sẻ linh hoạt theo điều kiện công bố sẵn."
            },
            {
              "id": "THCS-R5-M4",
              "order": 4,
              "isBoss": true,
              "timeLimit": 60,
              "type": "drag_sort",
              "title": "Câu 40 • TRÙM BÓNG ĐEN",
              "scenario": "Nhóm của An tìm thấy một bộ ảnh minh họa đẹp gắn giấy phép CC BY-NC (Ghi công – Phi thương mại). Kéo thả các trường hợp sử dụng sau vào đúng nhóm Được phép hoặc Không được phép:",
              "zones": [
                {
                  "id": "ok",
                  "label": "Được phép"
                },
                {
                  "id": "no",
                  "label": "Không được phép"
                }
              ],
              "items": [
                {
                  "id": "i1",
                  "text": "Chèn vào bài thuyết trình học tập trên lớp (không thu tiền) và ghi rõ tên tác giả cùng nguồn ảnh",
                  "zone": "ok"
                },
                {
                  "id": "i2",
                  "text": "In lên áo thun bán gây quỹ mà không ghi tên tác giả",
                  "zone": "no"
                },
                {
                  "id": "i3",
                  "text": "Dùng làm ảnh quảng cáo bán hàng trực tuyến",
                  "zone": "no"
                },
                {
                  "id": "i4",
                  "text": "Chỉnh sửa lại rồi đăng ký bản quyền dưới tên nhóm mình",
                  "zone": "no"
                }
              ],
              "explanation": "Giấy phép CC BY-NC cho phép sử dụng cho mục đích phi thương mại (như học tập) với điều kiện phải ghi công tác giả.",
              "hint": "NC là Phi thương mại (không bán hàng/quảng cáo), BY là phải ghi tên tác giả."
            }
          ]
        }
      ]
    },
    "thpt": {
      "id": "thpt",
      "name": "THPT",
      "sampleClass": "11A1",
      "certHeader": "CHƯƠNG TRÌNH GIÁO DỤC CÔNG DÂN SỐ — CẤP THPT",
      "regions": [
        {
          "id": 1,
          "name": "Vùng 1: Pháo Đài Mật Khẩu",
          "shortName": "Mật Khẩu",
          "topic": "Mật khẩu và bảo vệ thiết bị",
          "themeColor": "#2563eb",
          "background": "assets/backgrounds/vung-1.svg",
          "reward": {
            "id": "chia_khoa",
            "name": "Chìa khóa",
            "icon": "🗝️",
            "desc": "Mở khóa hành trình bảo mật. Đạt từ 32 điểm để giữ đủ 3 khiên ở Vùng 2."
          },
          "linkageRule": "Thưởng Chìa khóa. Dưới 32 điểm: Vùng 2 chỉ có 2 khiên.",
          "missions": [
            {
              "id": "THPT-R1-M1",
              "order": 1,
              "isBoss": false,
              "type": "drag_sort",
              "title": "Câu 41 • Kéo thả phân loại",
              "scenario": "Kéo thả các cách lưu trữ mật khẩu sau vào đúng nhóm An toàn (được khuyến nghị) hoặc Rủi ro cao (không nên dùng):",
              "zones": [
                {
                  "id": "safe",
                  "label": "An toàn (được khuyến nghị)"
                },
                {
                  "id": "risk",
                  "label": "Rủi ro cao (không nên dùng)"
                }
              ],
              "items": [
                {
                  "id": "i1",
                  "text": "Sử dụng trình quản lý mật khẩu (Password Manager) uy tín có mã hóa",
                  "zone": "safe"
                },
                {
                  "id": "i2",
                  "text": "Lưu toàn bộ mật khẩu trong tệp văn bản thuần (Notepad) ngoài màn hình chính",
                  "zone": "risk"
                },
                {
                  "id": "i3",
                  "text": "Nhắn tin lưu toàn bộ mật khẩu vào hộp thoại chat cá nhân",
                  "zone": "risk"
                },
                {
                  "id": "i4",
                  "text": "Ghi mật khẩu vào phần ghi chú công khai trên mạng xã hội",
                  "zone": "risk"
                }
              ],
              "explanation": "Trình quản lý mật khẩu giúp tạo mật khẩu ngẫu nhiên có độ phức tạp cao và lưu trữ trong kho mã hóa an toàn.",
              "hint": "Chỉ trình quản lý mật khẩu có mã hóa mới an toàn."
            },
            {
              "id": "THPT-R1-M2",
              "order": 2,
              "isBoss": false,
              "type": "multi_select",
              "title": "Câu 42 • Chọn nhiều đáp án",
              "scenario": "Chọn tất cả các biện pháp giúp giảm thiểu rủi ro bị nghe lén dữ liệu khi bắt buộc phải sử dụng mạng Wi-Fi công cộng (ở quán cà phê, sân bay):",
              "options": [
                {
                  "id": "a",
                  "text": "Hạn chế thực hiện các giao dịch tài chính nhạy cảm.",
                  "correct": true
                },
                {
                  "id": "b",
                  "text": "Ưu tiên truy cập các trang web có kết nối mã hóa HTTPS.",
                  "correct": true
                },
                {
                  "id": "c",
                  "text": "Sử dụng mạng riêng ảo (VPN) đáng tin cậy nếu cần truyền dữ liệu quan trọng.",
                  "correct": true
                },
                {
                  "id": "d",
                  "text": "Tắt tường lửa và bật chế độ chia sẻ tệp công cộng (Public File Sharing).",
                  "correct": false
                }
              ],
              "explanation": "Mạng Wi-Fi công cộng dễ bị tấn công trung gian (Man-in-the-Middle); cần dùng kết nối mã hóa (HTTPS/VPN) và tránh thao tác nhạy cảm.",
              "hint": "Cần giữ tường lửa bật và ưu tiên kết nối được mã hóa."
            },
            {
              "id": "THPT-R1-M3",
              "order": 3,
              "isBoss": false,
              "type": "mcq",
              "title": "Câu 43 • Trắc nghiệm",
              "scenario": "Vì sao xác thực hai yếu tố bằng ứng dụng xác thực (Authenticator App) hoặc khóa bảo mật vật lý (Security Key) thường được đánh giá an toàn hơn mã OTP gửi qua SMS?",
              "options": [
                {
                  "id": "a",
                  "text": "Vì mã OTP qua SMS có thể bị đánh cắp thông qua tấn công hoán đổi SIM (SIM swapping) hoặc mã độc đọc tin nhắn trên điện thoại",
                  "correct": true
                },
                {
                  "id": "b",
                  "text": "Vì tin nhắn SMS luôn bị chậm hơn 1 giờ",
                  "correct": false
                },
                {
                  "id": "c",
                  "text": "Vì ứng dụng xác thực không cần mật khẩu đăng nhập",
                  "correct": false
                },
                {
                  "id": "d",
                  "text": "Vì SMS chỉ hoạt động khi có kết nối Wi-Fi",
                  "correct": false
                }
              ],
              "explanation": "Ứng dụng tạo mã TOTP hoặc khóa bảo mật gắn trực tiếp với thiết bị, loại bỏ nguy cơ bị chiếm đoạt số điện thoại qua nhà mạng.",
              "hint": "Tin nhắn SMS có thể bị đánh cắp qua hoán đổi SIM hoặc mã độc."
            },
            {
              "id": "THPT-R1-M4",
              "order": 4,
              "isBoss": true,
              "timeLimit": 60,
              "type": "multi_select",
              "title": "Câu 44 • TRÙM BÓNG ĐEN",
              "scenario": "Bạn Minh phát hiện địa chỉ email học tập của mình nằm trong danh sách bị rò rỉ dữ liệu từ một diễn đàn cũ cách đây 2 năm. Chọn tất cả các bước Minh cần thực hiện để bảo vệ toàn diện hệ thống tài khoản:",
              "options": [
                {
                  "id": "a",
                  "text": "Đổi mật khẩu mạnh, duy nhất cho tài khoản trên diễn đàn cũ đó.",
                  "correct": true
                },
                {
                  "id": "b",
                  "text": "Đổi mật khẩu của tất cả các tài khoản khác từng dùng chung mật khẩu cũ.",
                  "correct": true
                },
                {
                  "id": "c",
                  "text": "Bật xác thực hai yếu tố (2FA) và rà soát lịch sử đăng nhập bất thường.",
                  "correct": true
                },
                {
                  "id": "d",
                  "text": "Chỉ cần xóa lịch sử duyệt web trên trình duyệt là đủ an toàn.",
                  "correct": false
                }
              ],
              "explanation": "Kẻ tấn công thường dùng dữ liệu rò rỉ cũ để thử đăng nhập tự động (Credential Stuffing) vào các dịch vụ khác; cần đổi toàn bộ mật khẩu trùng lặp và bật 2FA.",
              "hint": "Xóa lịch sử duyệt web không đổi được mật khẩu đã bị lộ."
            }
          ]
        },
        {
          "id": 2,
          "name": "Vùng 2: Chợ Tin Giả",
          "shortName": "Chống Lừa Đảo",
          "topic": "Phòng tránh lừa đảo trực tuyến",
          "themeColor": "#ea580c",
          "background": "assets/backgrounds/vung-2.svg",
          "reward": {
            "id": "kinh_soi",
            "name": "Kính soi",
            "icon": "🔍",
            "desc": "Vật phẩm soi manh mối: cho phép dùng gợi ý 1 lần ở Vùng 3."
          },
          "linkageRule": "Thưởng Kính soi: dùng gợi ý 1 lần ở Vùng 3.",
          "missions": [
            {
              "id": "THPT-R2-M1",
              "order": 1,
              "isBoss": false,
              "type": "match_columns",
              "title": "Câu 45 • Nối cột",
              "scenario": "Nối mỗi kịch bản lừa đảo ở Cột A với đặc điểm nhận diện ở Cột B:",
              "leftItems": [
                {
                  "id": "l1",
                  "text": "Lừa đảo bằng Deepfake",
                  "matchId": "r2"
                },
                {
                  "id": "l2",
                  "text": "Lừa đảo \"việc nhẹ lương cao – cộng tác viên chốt đơn\"",
                  "matchId": "r1"
                }
              ],
              "rightItems": [
                {
                  "id": "r1",
                  "text": "Hứa hẹn hoa hồng rất cao bất thường và yêu cầu người tham gia nạp tiền trước để \"làm nhiệm vụ\" hoặc \"mở khóa đơn hàng\"."
                },
                {
                  "id": "r2",
                  "text": "Dùng AI giả mạo khuôn mặt và giọng nói của người thân để gọi video vay tiền gấp."
                }
              ],
              "allowReuseB": false,
              "explanation": "Nhận diện đúng kịch bản Deepfake và lừa đảo cộng tác viên nạp tiền giúp học sinh cảnh giác và tránh thiệt hại tài chính.",
              "hint": "Deepfake dùng AI giả mạo khuôn mặt/giọng nói."
            },
            {
              "id": "THPT-R2-M2",
              "order": 2,
              "isBoss": false,
              "type": "true_false",
              "title": "Câu 46 • Đúng / Sai",
              "scenario": "Chọn Đúng hoặc Sai cho các dấu hiệu của kịch bản lừa đảo \"việc nhẹ lương cao – cộng tác viên chốt đơn trực tuyến\":",
              "statements": [
                {
                  "id": "s1",
                  "text": "Hứa hẹn mức hoa hồng cao bất thường so với công việc đơn giản.",
                  "correct": true
                },
                {
                  "id": "s2",
                  "text": "Yêu cầu người tham gia nạp tiền trước ngày càng lớn để \"mở khóa đơn hàng\".",
                  "correct": true
                },
                {
                  "id": "s3",
                  "text": "Ký hợp đồng lao động minh bạch và trả lương đúng quy định pháp luật mà không yêu cầu ứng tiền.",
                  "correct": false
                }
              ],
              "explanation": "Không có công việc hợp pháp nào yêu cầu người lao động phải tự chuyển tiền ứng trước ngày càng lớn để nhận lại hoa hồng.",
              "hint": "Dấu hiệu lừa đảo là hoa hồng bất thường và đòi nạp tiền trước."
            },
            {
              "id": "THPT-R2-M3",
              "order": 3,
              "isBoss": false,
              "type": "mcq",
              "title": "Câu 47 • Trắc nghiệm",
              "scenario": "Vì sao ngay cả khi một trang web có biểu tượng ổ khóa HTTPS, người dùng vẫn không thể mặc định 100% rằng trang web đó không phải là trang lừa đảo?",
              "options": [
                {
                  "id": "a",
                  "text": "Vì HTTPS chỉ mã hóa đường truyền dữ liệu giữa trình duyệt và máy chủ, kẻ lừa đảo vẫn có thể đăng ký chứng chỉ HTTPS cho tên miền giả mạo",
                  "correct": true
                },
                {
                  "id": "b",
                  "text": "Vì biểu tượng ổ khóa chỉ là hình ảnh trang trí của trình duyệt",
                  "correct": false
                },
                {
                  "id": "c",
                  "text": "Vì HTTPS chỉ hoạt động trên máy tính, không hoạt động trên điện thoại",
                  "correct": false
                },
                {
                  "id": "d",
                  "text": "Vì mọi trang web lừa đảo đều không bao giờ dùng được HTTPS",
                  "correct": false
                }
              ],
              "explanation": "HTTPS bảo vệ dữ liệu trên đường truyền chứ không xác nhận chủ sở hữu trang web là đáng tin cậy; cần kiểm tra kỹ tên miền chính xác và nguồn gốc trang.",
              "hint": "HTTPS mã hóa đường truyền nhưng kẻ xấu vẫn mua được chứng chỉ SSL."
            },
            {
              "id": "THPT-R2-M4",
              "order": 4,
              "isBoss": true,
              "timeLimit": 60,
              "type": "order_steps",
              "title": "Câu 48 • TRÙM BÓNG ĐEN (Sắp xếp)",
              "scenario": "Một số điện thoại lạ gọi cho học sinh lớp 11 tự xưng là cán bộ công an, yêu cầu cài tệp .apk qua Zalo để \"xác minh trực tuyến\" và dặn không nói với gia đình. Sắp xếp các bước xử lý đúng nhất:",
              "steps": [
                {
                  "id": "st1",
                  "text": "Ngắt cuộc gọi ngay lập tức."
                },
                {
                  "id": "st2",
                  "text": "Tuyệt đối không cài đặt tệp .apk ngoài luồng và không cung cấp thông tin hay chuyển tiền."
                },
                {
                  "id": "st3",
                  "text": "Giữ bình tĩnh và trao đổi ngay với gia đình."
                },
                {
                  "id": "st4",
                  "text": "Liên hệ công an địa phương nếu cần xác minh thông tin chính thức."
                }
              ],
              "explanation": "Cơ quan công an không làm việc, không yêu cầu cài ứng dụng .apk lạ hay chuyển tiền qua điện thoại. Cài tệp .apk giả mạo sẽ khiến kẻ xấu chiếm quyền điều khiển toàn bộ điện thoại.",
              "hint": "Ngắt cuộc gọi → Không cài .apk → Báo gia đình → Xác minh tại công an địa phương nếu cần."
            }
          ]
        },
        {
          "id": 3,
          "name": "Vùng 3: Kho Lưu Trữ Cá Nhân",
          "shortName": "Quyền Riêng Tư",
          "topic": "Bảo vệ dữ liệu cá nhân và quyền riêng tư",
          "themeColor": "#0d9488",
          "background": "assets/backgrounds/vung-3.svg",
          "reward": {
            "id": "ao_giap",
            "name": "Áo giáp",
            "icon": "🛡️",
            "desc": "Bảo vệ danh tính số. Dưới 32 điểm: Vùng 4 sẽ có thêm 1 tin nhắn quấy rối (không tính điểm)."
          },
          "linkageRule": "Thưởng Áo giáp. Dưới 32 điểm: Vùng 4 có thêm 1 tin nhắn quấy rối, không tính điểm.",
          "missions": [
            {
              "id": "THPT-R3-M1",
              "order": 1,
              "isBoss": false,
              "type": "fill_blank",
              "title": "Câu 49 • Kéo thả điền từ",
              "scenario": "Kéo thả cụm từ thích hợp để hoàn thành nguyên tắc tách biệt danh tính số:",
              "template": "Tách biệt danh tính số là phân tách rõ ràng giữa {{0}} với {{1}} và kiểm soát {{2}} của từng tài khoản nhằm xây dựng {{3}} tích cực.",
              "blanks": [
                "tài khoản học tập/chuyên nghiệp",
                "tài khoản giải trí cá nhân",
                "quyền hiển thị dữ liệu",
                "danh tiếng trực tuyến"
              ],
              "wordBank": [
                "tài khoản học tập/chuyên nghiệp",
                "tài khoản giải trí cá nhân",
                "quyền hiển thị dữ liệu",
                "danh tiếng trực tuyến"
              ],
              "explanation": "Quản lý danh tính số hiệu quả giúp xây dựng danh tiếng trực tuyến tích cực cho học tập/nghề nghiệp và hạn chế lộ lọt thông tin riêng tư.",
              "hint": "Tách tài khoản học tập/chuyên nghiệp khỏi giải trí, kiểm soát quyền hiển thị để giữ danh tiếng trực tuyến."
            },
            {
              "id": "THPT-R3-M2",
              "order": 2,
              "isBoss": false,
              "type": "drag_sort",
              "title": "Câu 50 • Kéo thả phân loại",
              "scenario": "Kéo thả các loại dữ liệu sau vào đúng nhóm Rủi ro cao (không nên nhập vào AI công cộng) hoặc An toàn hơn để tham khảo trên AI công cộng:",
              "zones": [
                {
                  "id": "high",
                  "label": "Rủi ro cao (không nhập vào AI công cộng)"
                },
                {
                  "id": "low",
                  "label": "An toàn hơn để tham khảo"
                }
              ],
              "items": [
                {
                  "id": "i1",
                  "text": "Số CCCD và hồ sơ bệnh án",
                  "zone": "high"
                },
                {
                  "id": "i2",
                  "text": "Câu hỏi về cách giải một bài toán hình học",
                  "zone": "low"
                },
                {
                  "id": "i3",
                  "text": "Mật khẩu và dữ liệu mật của tổ chức",
                  "zone": "high"
                },
                {
                  "id": "i4",
                  "text": "Đề cương ôn tập kiến thức phổ thông công khai",
                  "zone": "low"
                },
                {
                  "id": "i5",
                  "text": "Thông tin cá nhân của người khác chưa được cho phép",
                  "zone": "high"
                }
              ],
              "explanation": "Dữ liệu nhập vào công cụ AI công cộng có thể được lưu trữ hoặc dùng để huấn luyện mô hình, nên cần bảo vệ dữ liệu cá nhân khi sử dụng AI.",
              "hint": "CCCD, bệnh án, mật khẩu và thông tin riêng tư của người khác tuyệt đối không nhập vào AI công cộng."
            },
            {
              "id": "THPT-R3-M3",
              "order": 3,
              "isBoss": false,
              "type": "mcq",
              "title": "Câu 51 • Trắc nghiệm",
              "scenario": "Khi đọc Chính sách Quyền riêng tư của một ứng dụng mới, điều khoản nào sau đây đáng lo ngại nhất đối với quyền riêng tư của người dùng?",
              "options": [
                {
                  "id": "a",
                  "text": "Cam kết mã hóa dữ liệu người dùng khi truyền tải",
                  "correct": false
                },
                {
                  "id": "b",
                  "text": "Cho phép người dùng xem, xuất và yêu cầu xóa tài khoản cùng dữ liệu cá nhân bất cứ lúc nào",
                  "correct": false
                },
                {
                  "id": "c",
                  "text": "Cho phép ứng dụng thu thập vị trí liên tục ngay cả khi không mở ứng dụng và bán/chia sẻ cho bên thứ ba không xác định mà không có tùy chọn từ chối",
                  "correct": true
                },
                {
                  "id": "d",
                  "text": "Thông báo rõ mục đích thu thập email để gửi thông báo bảo mật",
                  "correct": false
                }
              ],
              "explanation": "Việc thu thập dữ liệu quá mức cần thiết và chia sẻ cho bên thứ ba mà không cho người dùng quyền kiểm soát là dấu hiệu rủi ro lớn về quyền riêng tư.",
              "hint": "Tìm điều khoản thu thập dữ liệu quá mức và không cho phép từ chối."
            },
            {
              "id": "THPT-R3-M4",
              "order": 4,
              "isBoss": true,
              "timeLimit": 60,
              "type": "multi_select",
              "title": "Câu 52 • TRÙM BÓNG ĐEN",
              "scenario": "Trước kỳ tuyển sinh đại học và nộp hồ sơ học bổng, Vy muốn rà soát lại danh tiếng trực tuyến của mình. Chọn tất cả các hành động mang lại hiệu quả thực tế:",
              "options": [
                {
                  "id": "a",
                  "text": "Tự tìm kiếm tên và email của mình trên công cụ tìm kiếm để kiểm tra dấu chân số công khai.",
                  "correct": true
                },
                {
                  "id": "b",
                  "text": "Rà soát cài đặt quyền riêng tư trên các mạng xã hội và ẩn/xóa nội dung thiếu phù hợp trong quá khứ.",
                  "correct": true
                },
                {
                  "id": "c",
                  "text": "Gỡ quyền truy cập của các ứng dụng bên thứ ba không còn sử dụng.",
                  "correct": true
                },
                {
                  "id": "d",
                  "text": "Chỉ cần xóa ứng dụng khỏi màn hình điện thoại mà không kiểm tra các bài đăng cũ.",
                  "correct": false
                }
              ],
              "explanation": "Chủ động kiểm toán dấu chân số, thu hồi quyền ứng dụng thừa và kiểm soát nội dung công khai là cách quản lý danh tính số bền vững.",
              "hint": "Xóa ứng dụng trên điện thoại không làm mất bài đăng cũ trên mạng."
            }
          ]
        },
        {
          "id": 4,
          "name": "Vùng 4: Quảng Trường Giao Tiếp",
          "shortName": "Ứng Xử Mạng",
          "topic": "Ứng xử trên mạng",
          "themeColor": "#7c3aed",
          "background": "assets/backgrounds/vung-4.svg",
          "reward": {
            "id": "dong_minh",
            "name": "Đồng minh",
            "icon": "🤝",
            "desc": "Người bạn đồng hành tin cậy: cho phép dùng gợi ý 1 lần ở Vùng 5."
          },
          "linkageRule": "Thưởng Đồng minh: dùng gợi ý 1 lần ở Vùng 5.",
          "harassmentEvent": {
            "sender": "Tài khoản ẩn danh (Bóng Đen)",
            "message": "Này! Sao trả lời chậm thế? Không dám cãi lại à? Để tôi chụp ảnh chế tung lên nhóm cho mọi người cười nhé!",
            "options": [
              {
                "id": "h1",
                "text": "Không đôi co, chụp màn hình lưu bằng chứng, chặn tài khoản và báo ngay cho thầy cô/gia đình.",
                "safe": true
              },
              {
                "id": "h2",
                "text": "Nhắn tin chửi lại thật nặng để không bị bắt nạt.",
                "safe": false
              },
              {
                "id": "h3",
                "text": "Im lặng xóa hết tin nhắn và tự chịu đựng một mình.",
                "safe": false
              }
            ],
            "feedbackSafe": "Rất tỉnh táo! Không đôi co, lưu bằng chứng, chặn và báo người lớn là cách xử lý an toàn nhất trước tin nhắn quấy rối (sự kiện này không tính điểm).",
            "feedbackUnsafe": "Cẩn thận nhé! Trả đũa hoặc xóa bằng chứng đều khiến tình huống tệ hơn. Hãy nhớ: Không trả lời, lưu bằng chứng, chặn và báo người lớn (sự kiện này không tính điểm)."
          },
          "missions": [
            {
              "id": "THPT-R4-M1",
              "order": 1,
              "isBoss": false,
              "type": "match_columns",
              "title": "Câu 53 • Nối cột",
              "scenario": "Nối mỗi thuật ngữ ở Cột A với định nghĩa đúng ở Cột B:",
              "leftItems": [
                {
                  "id": "l1",
                  "text": "Doxxing",
                  "matchId": "r2"
                },
                {
                  "id": "l2",
                  "text": "An sinh số (Digital Wellbeing)",
                  "matchId": "r1"
                },
                {
                  "id": "l3",
                  "text": "Fact-checking",
                  "matchId": "r3"
                }
              ],
              "rightItems": [
                {
                  "id": "r1",
                  "text": "Xem xét tác động của công nghệ và dịch vụ số đối với sức khỏe tinh thần, thể chất và cảm xúc để nâng cao sức khỏe người dùng."
                },
                {
                  "id": "r2",
                  "text": "Hành vi tự ý thu thập và đăng tải công khai thông tin cá nhân (địa chỉ nhà, số điện thoại, nơi học tập) của người khác nhằm kích động công kích."
                },
                {
                  "id": "r3",
                  "text": "Hoạt động kiểm chứng tính xác thực của thông tin trước khi tin tưởng hoặc chia sẻ."
                }
              ],
              "allowReuseB": false,
              "explanation": "Doxxing là hành vi xâm phạm nghiêm trọng quyền riêng tư, còn an sinh số hướng tới bảo vệ sức khỏe thể chất, tinh thần và cảm xúc trong môi trường số.",
              "hint": "Doxxing là tung thông tin cá nhân ác ý; Fact-checking là kiểm chứng thông tin."
            },
            {
              "id": "THPT-R4-M2",
              "order": 2,
              "isBoss": false,
              "type": "multi_select",
              "title": "Câu 54 • Chọn nhiều đáp án",
              "scenario": "Chọn tất cả các khía cạnh thuộc nội dung của An sinh số (Digital Wellbeing):",
              "options": [
                {
                  "id": "a",
                  "text": "Tác động của công nghệ và dịch vụ số đối với sức khỏe thể chất.",
                  "correct": true
                },
                {
                  "id": "b",
                  "text": "Tác động của công nghệ đối với sức khỏe tinh thần và cảm xúc.",
                  "correct": true
                },
                {
                  "id": "c",
                  "text": "Cân bằng thời gian sử dụng thiết bị số để nâng cao chất lượng sống.",
                  "correct": true
                },
                {
                  "id": "d",
                  "text": "Chỉ quan tâm đến tốc độ đường truyền Internet cao nhất có thể.",
                  "correct": false
                }
              ],
              "explanation": "An sinh số hướng tới việc cân bằng thời gian sử dụng thiết bị, bảo vệ sức khỏe thể chất, tinh thần và cảm xúc trong môi trường số.",
              "hint": "An sinh số tập trung vào sức khỏe thể chất, tinh thần và cảm xúc."
            },
            {
              "id": "THPT-R4-M3",
              "order": 3,
              "isBoss": false,
              "type": "drag_sort",
              "title": "Câu 55 • Kéo thả phân loại",
              "scenario": "Kéo thả các hành vi sau vào đúng nhóm Tranh luận văn minh hoặc Ứng xử tiêu cực trên diễn đàn trực tuyến:",
              "zones": [
                {
                  "id": "civil",
                  "label": "Tranh luận văn minh"
                },
                {
                  "id": "toxic",
                  "label": "Ứng xử tiêu cực"
                }
              ],
              "items": [
                {
                  "id": "i1",
                  "text": "Tập trung phân tích luận điểm bằng dẫn chứng đáng tin cậy",
                  "zone": "civil"
                },
                {
                  "id": "i2",
                  "text": "Công kích cá nhân, mỉa mai trình độ của người có ý kiến trái chiều",
                  "zone": "toxic"
                },
                {
                  "id": "i3",
                  "text": "Tôn trọng quan điểm khác biệt và tránh ngôn từ kích động thù địch",
                  "zone": "civil"
                },
                {
                  "id": "i4",
                  "text": "Dùng tài khoản ẩn danh để bình luận nặng nề rồi chặn đối phương",
                  "zone": "toxic"
                }
              ],
              "explanation": "Tranh luận văn minh trên không gian mạng dựa trên lập luận, bằng chứng xác thực và sự tôn trọng nhân phẩm của mọi cá nhân.",
              "hint": "Tranh luận văn minh dựa trên dẫn chứng và sự tôn trọng, không công kích cá nhân."
            },
            {
              "id": "THPT-R4-M4",
              "order": 4,
              "isBoss": true,
              "timeLimit": 60,
              "type": "multi_select",
              "title": "Câu 56 • TRÙM BÓNG ĐEN",
              "scenario": "Một video cắt ghép không rõ ngữ cảnh về một sự việc xảy ra tại trường học đang lan truyền nhanh trên mạng xã hội kèm nhiều bình luận quy chụp gay gắt. Chọn tất cả các hành động phù hợp của học sinh THPT:",
              "options": [
                {
                  "id": "a",
                  "text": "Không chia sẻ lại video khi chưa được xác minh.",
                  "correct": true
                },
                {
                  "id": "b",
                  "text": "Báo cáo (report) nội dung nếu có dấu hiệu xâm phạm quyền riêng tư hoặc xúc phạm danh dự.",
                  "correct": true
                },
                {
                  "id": "c",
                  "text": "Chờ thông tin chính thức từ nhà trường hoặc cơ quan có thẩm quyền.",
                  "correct": true
                },
                {
                  "id": "d",
                  "text": "Bình luận nêu rõ họ tên và lớp của học sinh trong video cho mọi người tiện tìm.",
                  "correct": false
                }
              ],
              "explanation": "Từ chối tiếp tay cho thông tin chưa kiểm chứng và bảo vệ danh dự, quyền riêng tư của người liên quan thể hiện bản lĩnh công dân số có trách nhiệm.",
              "hint": "Không chia sẻ tin chưa kiểm chứng và tuyệt đối không tiết lộ danh tính người trong video."
            }
          ]
        },
        {
          "id": 5,
          "name": "Vùng 5: Thư Viện Sáng Tạo",
          "shortName": "Bản Quyền Số",
          "topic": "Bản quyền số",
          "themeColor": "#ca8a04",
          "background": "assets/backgrounds/vung-5.svg",
          "reward": {
            "id": "huy_hieu",
            "name": "Huy hiệu Vệ binh số",
            "icon": "🏅",
            "desc": "Danh hiệu cao quý dành cho người hoàn thành cả 5 vùng cùng Bin!"
          },
          "linkageRule": "Thưởng Huy hiệu Vệ binh số và mở khóa Giấy chứng nhận.",
          "missions": [
            {
              "id": "THPT-R5-M1",
              "order": 1,
              "isBoss": false,
              "type": "match_columns",
              "title": "Câu 57 • Nối cột",
              "scenario": "Nối mỗi ký hiệu trong giấy phép Creative Commons ở Cột A với yêu cầu tương ứng ở Cột B:",
              "leftItems": [
                {
                  "id": "l1",
                  "text": "BY (Attribution)",
                  "matchId": "r2"
                },
                {
                  "id": "l2",
                  "text": "SA (ShareAlike)",
                  "matchId": "r1"
                },
                {
                  "id": "l3",
                  "text": "ND (NoDerivatives)",
                  "matchId": "r3"
                },
                {
                  "id": "l4",
                  "text": "CC0 (Public Domain)",
                  "matchId": "r4"
                }
              ],
              "rightItems": [
                {
                  "id": "r1",
                  "text": "Chia sẻ tác phẩm phái sinh dưới cùng giấy phép tương tự."
                },
                {
                  "id": "r2",
                  "text": "Ghi công tác giả gốc."
                },
                {
                  "id": "r3",
                  "text": "Không được chỉnh sửa, cắt ghép tạo tác phẩm phái sinh."
                },
                {
                  "id": "r4",
                  "text": "Thuộc phạm vi công cộng, được sử dụng tự do."
                }
              ],
              "allowReuseB": false,
              "explanation": "Hiểu rõ từng ký hiệu của hệ thống giấy phép Creative Commons giúp người dùng khai thác và chia sẻ tài nguyên số đúng quy định bản quyền.",
              "hint": "BY = Ghi công, SA = Chia sẻ tương tự, ND = Không phái sinh, CC0 = Phạm vi công cộng."
            },
            {
              "id": "THPT-R5-M2",
              "order": 2,
              "isBoss": false,
              "type": "multi_select",
              "title": "Câu 58 • Chọn nhiều đáp án",
              "scenario": "Chọn tất cả các hành động thể hiện đạo đức và tôn trọng bản quyền số khi dùng công cụ AI tạo sinh hỗ trợ dự án học tập:",
              "options": [
                {
                  "id": "a",
                  "text": "Minh bạch về mức độ sử dụng AI theo quy định của giáo viên.",
                  "correct": true
                },
                {
                  "id": "b",
                  "text": "Tự kiểm chứng lại tính chính xác của thông tin do AI đưa ra.",
                  "correct": true
                },
                {
                  "id": "c",
                  "text": "Kiểm tra nguy cơ vi phạm bản quyền của nội dung đầu ra.",
                  "correct": true
                },
                {
                  "id": "d",
                  "text": "Yêu cầu AI sao chép y nguyên phong cách và tác phẩm có bản quyền của họa sĩ khác để đi thi.",
                  "correct": false
                }
              ],
              "explanation": "Sử dụng AI có trách nhiệm đòi hỏi tính minh bạch, tự kiểm chứng độ tin cậy và tôn trọng quyền sở hữu trí tuệ.",
              "hint": "Dùng AI cần minh bạch, kiểm chứng và không sao chép tác phẩm có bản quyền."
            },
            {
              "id": "THPT-R5-M3",
              "order": 3,
              "isBoss": false,
              "type": "true_false",
              "title": "Câu 59 • Đúng / Sai",
              "scenario": "Chọn Đúng hoặc Sai cho các nhận định về việc sử dụng phần mềm bẻ khóa (crack) hoặc tải lậu tài liệu, phim ảnh trên các trang web vi phạm bản quyền:",
              "statements": [
                {
                  "id": "s1",
                  "text": "Hành vi này xâm phạm quyền sở hữu trí tuệ và vi phạm quy định pháp luật.",
                  "correct": true
                },
                {
                  "id": "s2",
                  "text": "Các tệp crack và trang tải lậu thường bị kẻ xấu cài sẵn mã độc đánh cắp dữ liệu hoặc mã độc tống tiền (ransomware).",
                  "correct": true
                },
                {
                  "id": "s3",
                  "text": "Phần mềm mã nguồn mở hoặc bản giáo dục miễn phí hợp pháp là giải pháp thay thế an toàn và đúng luật.",
                  "correct": true
                }
              ],
              "explanation": "Tôn trọng bản quyền phần mềm (hoặc chọn phần mềm mã nguồn mở, bản giáo dục miễn phí hợp pháp) đồng thời bảo vệ thiết bị khỏi mã độc nguy hiểm.",
              "hint": "Cả 3 nhận định đều nêu đúng rủi ro của phần mềm crack và giải pháp thay thế an toàn."
            },
            {
              "id": "THPT-R5-M4",
              "order": 4,
              "isBoss": true,
              "timeLimit": 60,
              "type": "match_columns",
              "title": "Câu 60 • TRÙM BÓNG ĐEN (Nối cột)",
              "scenario": "Câu lạc bộ Truyền thông trường THPT muốn sản xuất video tuyên truyền an toàn mạng đăng lên YouTube công khai. Nối mỗi tài nguyên ở Cột A với cách xử lý đúng quy định bản quyền ở Cột B:",
              "leftItems": [
                {
                  "id": "l1",
                  "text": "Ảnh nền gắn nhãn CC0 (Public Domain)",
                  "matchId": "r2"
                },
                {
                  "id": "l2",
                  "text": "Đoạn nhạc gắn nhãn CC BY-ND (Ghi công – Không phái sinh)",
                  "matchId": "r3"
                },
                {
                  "id": "l3",
                  "text": "Đoạn video cắt từ phim chiếu rạp đang có bản quyền",
                  "matchId": "r1"
                }
              ],
              "rightItems": [
                {
                  "id": "r1",
                  "text": "Loại bỏ vì chưa xin phép chủ sở hữu bản quyền."
                },
                {
                  "id": "r2",
                  "text": "Có thể sử dụng tự do cho video."
                },
                {
                  "id": "r3",
                  "text": "Giữ nguyên đoạn nhạc không cắt ghép làm biến dạng kèm ghi công đúng chuẩn (hoặc thay bằng nhạc CC BY)."
                }
              ],
              "allowReuseB": false,
              "explanation": "Tài nguyên CC0 được dùng tự do; giấy phép ND (NoDerivatives) không cho phép tạo tác phẩm phái sinh/chỉnh sửa; còn phim chiếu rạp có bản quyền không được tự ý trích dùng khi chưa có phép hoặc vượt quá giới hạn ngoại lệ hợp pháp.",
              "hint": "CC0 dùng tự do; CC BY-ND giữ nguyên và ghi công; phim bản quyền phải loại bỏ."
            }
          ]
        }
      ]
    }
  }
};
