/**
 * GobitaMagnetVault v2.0 — Lazy-Loaded Prompt & Template Playbook Vault + Perk Redemption Modals
 * Ticket: T-641 (Q223 = A Parts 2–3 · Q224 = A · DECISIONS.md:145)
 *
 * Rules Enforced:
 *  - Rule S1 / D0: Uses strictly existing Gobita design tokens (#3A2C22, #6B5044, #6F6152, #EDE4D8,
 *    #F7F2EB, #FBF4E6, #FCFAF6, #ECD8AC, #F2CE73, #F97300, #E3D8C8, #D9CDBC, Montserrat) — 0 new hex/svg/emoji.
 *  - Rule S3 / reaudit A4 (< 3.50 MB): 100% lazy-loaded on demand (#/shop, #/community, #/live, #/teacher)
 *    so cold #/home loads 0 extra bytes.
 */
(function () {
  'use strict';
  if (typeof window !== 'undefined' && window.GobitaMagnetVault) return;

  var PLAYBOOKS = {
    'VAULT-PROMPT-01': {
      code: 'VAULT-PROMPT-01',
      filename: 'gobita-vault-01-gtm-sales-channel-playbook.md',
      title_vi: 'Bộ Khuôn Prompt GTM, Kênh Phân Phối & Chốt Sales Thực Chiến',
      title_en: 'GTM, Channel Strategy & B2B/Retail Sales Prompt Playbook',
      content_md: [
        '# GOBITA.AI — BỘ KHUÔN PROMPT #01: GTM, KÊNH PHÂN PHỐI & CHỐT SALES THỰC CHIẾN',
        '> *"Go Big, Take Action — Nếu không đo lường được thì không quản trị được."*',
        '',
        '---',
        '',
        '## 1. Khuôn Phân Tích Thị Trường & Mở Rộng Độ Phủ Kênh (McKinsey MECE)',
        '```text',
        'Đóng vai Giám đốc Chiến lược Phát triển Kênh Phân phối (10+ năm kinh nghiệm GTM Retail & B2B tại Việt Nam).',
        'Bối cảnh doanh nghiệp của tôi:',
        '- Ngành hàng / Sản phẩm: [Điền sản phẩm + phân khúc giá]',
        '- Kênh hiện tại & doanh số/tháng: [GT / MT / E-commerce / Đại lý cấp 1-2]',
        '- Mục tiêu 90 ngày tới: [VD: Mở thêm 50 đại lý nhỏ hoặc tăng 30% sell-out]',
        '',
        'Hãy lập Kế hoạch Mở rộng Kênh theo cấu trúc MECE (không trùng lặp, không bỏ sót):',
        '1. Bản đồ 3 nhóm điểm bán mục tiêu (Tier A / B / C) kèm tiêu chí chọn lọc định lượng.',
        '2. Chính sách chiết khấu, thưởng sell-out & trưng bày (POSM) bảo vệ biên lợi nhuận gộp >= [X]%.',
        '3. Bảng đối ứng đối thủ cạnh tranh trực tiếp (3 đòn phản công khi đối thủ phá giá).',
        '4. Bảng KPI tuần cho đội sales thị trường (5 chỉ số đo được ngay trên Google Sheet).',
        'Lưu ý chống bịa (Epistemic Check): Mọi giả định về tỷ lệ chuyển đổi phải ghi rõ [GIẢ ĐỊNH] và cách kiểm chứng thực tế trong 7 ngày đầu.',
        '```',
        '',
        '## 2. Khuôn Xử Lý Từ Chối & Kịch Bản Chốt Sales B2B / Đại Lý',
        '```text',
        'Bạn là Chuyên gia Đàm phán Thương mại B2B.',
        'Khách hàng mục tiêu: [Chủ đại lý / Giám đốc mua hàng SME]',
        'Lời từ chối thực tế khách vừa nói: "[VD: Hàng bên em giá cao hơn bên X 12%, anh đang còn tồn kho nhiều]"',
        '',
        'Hãy viết cho tôi:',
        '1. Chẩn đoán động cơ ẩn đằng sau lời từ chối (dòng tiền, vòng quay tồn kho, hay rủi ro bán chậm).',
        '2. 3 kịch bản phản hồi ngắn gọn (< 90 từ/kịch bản) dùng ngôn ngữ thực tế thương trường Việt Nam:',
        '   - Phương án A: Đổi bài toán Giá nhập sang bài toán Lợi nhuận ròng × Vòng quay vốn 30 ngày.',
        '   - Phương án B: Gói thử nghiệm rủi ro bằng 0 (Đổi trả / Hỗ trợ sell-out đợt đầu).',
        '   - Phương án C: Câu hỏi mở khóa quyết định chốt lịch hẹn demo 15 phút.',
        '```',
        '',
        '## 3. Khuôn Soạn Chiến Dịch Online-to-Offline (O2O) Thu Hút Khách Cuối',
        '```text',
        'Đóng vai Trưởng phòng Trade & Digital Marketing.',
        'Sản phẩm: [Tên sản phẩm] · Ngân sách chiến dịch 30 ngày: [Số tiền VNĐ].',
        'Hãy thiết kế phễu O2O kéo khách từ TikTok/Facebook/Zalo về điểm bán hoặc chốt đơn trực tiếp:',
        '- 3 góc thông điệp (Hook 3 giây đầu) đánh trúng nỗi đau thật của khách hàng.',
        '- Cơ chế ưu đãi / quà tặng kèm giữ nguyên giá trị thương hiệu (không giảm giá sâu phá kênh).',
        '- Quy trình chăm sóc lại (CRM 1-3-7-21 ngày) qua Zalo/Email để tăng tỷ lệ mua lặp lại.',
        '- Công thức tính điểm hòa vốn (Break-even ROAS & CAC tối đa cho phép).',
        '```',
        '',
        '## 4. Checklist Kiểm Chứng Trước Khi Triển Khai (Gobita Anti-Hallucination)',
        '- [ ] Đã kiểm tra biên lợi nhuận ròng sau mọi tầng chiết khấu & quà tặng?',
        '- [ ] Đã chạy thử thông điệp trên 5 khách hàng thật trước khi chi ngân sách lớn?',
        '- [ ] Đã gắn mã theo dõi nguồn khách (UTM / Mã đại lý) cho từng điểm chạm?'
      ].join('\n')
    },
    'VAULT-PROMPT-02': {
      code: 'VAULT-PROMPT-02',
      filename: 'gobita-vault-02-office-hr-finance-4c-playbook.md',
      title_vi: 'Bộ Khuôn Prompt Văn Phòng · Nhân Sự · Tài Chính Chuẩn Khung 4C',
      title_en: 'Office, HR & Finance 4C Executive Prompt Playbook',
      content_md: [
        '# GOBITA.AI — BỘ KHUÔN PROMPT #02: VĂN PHÒNG · NHÂN SỰ · TÀI CHÍNH CHUẨN 4C',
        '> *Khung 4C Gobita: Context (Bối cảnh) · Constraints (Ràng buộc) · Criteria (Tiêu chí chuẩn) · Check (Tự kiểm lỗi)*',
        '',
        '---',
        '',
        '## 1. Tóm Tắt Báo Cáo Dài Thành Bản Điều Hành 2 Phút Cho Sếp / CFO (Pyramid Principle)',
        '```text',
        '[CONTEXT] Tôi là [Vị trí của bạn], cần trình bày báo cáo dưới đây cho [CEO / CFO / Giám đốc Khối] chỉ có 2 phút đọc trên điện thoại.',
        '[CONSTRAINTS] Tuyệt đối không dùng lời mở đầu sáo rỗng. Đưa kết luận và đề xuất quyết định lên dòng đầu tiên (McKinsey Pyramid Principle). Không tự suy diễn con số không có trong dữ liệu gốc.',
        '[CRITERIA] Trình bày đúng 4 phần:',
        '1. KẾT LUẬN ĐIỀU HÀNH (1 câu duy nhất nêu rõ trạng thái Đạt/Chậm & quyết định cần sếp chốt).',
        '2. 3 CON SỐ QUAN TRỌNG NHẤT (So sánh Thực đạt vs Kế hoạch/Kỳ trước + nguyên nhân gốc).',
        '3. RỦI RO & ĐIỂM NGHẼN (Tối đa 2 điểm nghẽn lớn nhất kèm tác động ước tính).',
        '4. PHƯƠNG ÁN HÀNH ĐỘNG TUẦN TỚI (Bảng: Đầu việc | Người phụ trách | Hạn chót | Kết quả đo được).',
        '[CHECK] Cuối bài, liệt kê các số liệu trong văn bản gốc bị thiếu hoặc mâu thuẫn (nếu có).',
        '',
        'Dữ liệu / Báo cáo gốc:',
        '"""',
        '[Dán nội dung báo cáo hoặc bảng số liệu vào đây]',
        '"""',
        '```',
        '',
        '## 2. Nhân Sự (HR): Thiết Kế JD Thực Chiến & Bảng Chấm Phỏng Vấn Hành Vi (BARS)',
        '```text',
        '[CONTEXT] Công ty SME ngành [Ngành nghề], quy mô [N] nhân sự, cần tuyển vị trí [Tên vị trí] với mức ngân sách lương [Khoảng lương].',
        '[CONSTRAINTS] Bỏ mọi câu mô tả chung chung ("năng động, chịu áp lực cao"). Mọi đầu việc phải gắn với sản phẩm đầu ra đo được trong 30-60-90 ngày đầu.',
        '[CRITERIA] Xuất ra:',
        '1. Bản mô tả công việc gắn KPI 30-60-90 ngày (5 nhiệm vụ cốt lõi).',
        '2. Bộ 5 câu hỏi phỏng vấn tình huống thực tế (STAR) để bóc tách ứng viên làm thật vs ứng viên nói hay.',
        '3. Thang chấm điểm 1–5 điểm (Rubric: 1 điểm trả lời thế nào, 3 điểm thế nào, 5 điểm xuất sắc thế nào).',
        '[CHECK] Chỉ ra 2 rủi ro tuyển sai thường gặp nhất ở vị trí này và bài test thực hành 30 phút để lọc.',
        '```',
        '',
        '## 3. Tài Chính & Vận Hành: Soát Điểm Nghẽn Chi Phí & Lãng Phí Ngân Sách',
        '```text',
        '[CONTEXT] Dưới đây là bảng chi phí vận hành của bộ phận/công ty trong [3 tháng gần nhất].',
        '[CONSTRAINTS] Chỉ tính toán dựa trên con số đã cung cấp; chỗ nào thiếu dữ liệu phải ghi [THIẾU DỮ LIỆU - CẦN HỎI KẾ TOÁN].',
        '[CRITERIA]',
        '1. Phân nhóm chi phí theo tỷ trọng Pareto 80/20 (nhóm 20% khoản mục chiếm 80% tổng chi).',
        '2. Phát hiện các khoản biến động bất thường (> 15% giữa các tháng) và đặt 3 câu hỏi kiểm toán cho từng khoản.',
        '3. Đề xuất 3 hành động cắt giảm lãng phí an toàn (không ảnh hưởng doanh thu & chất lượng khách hàng) kèm số tiền tiết kiệm dự kiến/tháng.',
        '',
        'Bảng số liệu CSV/Excel:',
        '"""',
        '[Copy-paste vùng bảng Excel vào đây]',
        '"""',
        '```'
      ].join('\n')
    },
    'VAULT-PROMPT-03': {
      code: 'VAULT-PROMPT-03',
      filename: 'gobita-vault-03-sme-automation-0code-playbook.md',
      title_vi: 'Bộ Khuôn Tự Động Hóa Quy Trình SME 0% Code & Chế Tác Bảo Bối AI',
      title_en: 'SME Zero-Code Workflow Automation & Custom AI Tooling Playbook',
      content_md: [
        '# GOBITA.AI — BỘ KHUÔN PROMPT #03: TỰ ĐỘNG HÓA SME 0% CODE & CHẾ TÁC BẢO BỐI AI',
        '> *Dành cho Học viên đạt từ Cột mốc #02 (Researcher / Thực Chiến) trở lên*',
        '',
        '---',
        '',
        '## 1. Khuôn Đúc "Trợ Lý Nội Bộ 24/7" (Custom Gem / Claude Project / GPTs)',
        '```text',
        'Tôi muốn đóng gói quy trình chuyên môn sau thành một Trợ lý AI nội bộ (System Instructions) cho nhân viên mới dùng ngay không cần biết viết prompt:',
        '- Tên quy trình: [VD: Soát hợp đồng đại lý / Viết báo giá kỹ thuật / Trả lời khiếu nại cấp 1]',
        '- Đầu vào nhân viên sẽ dán vào: [VD: Tin nhắn khách hàng hoặc bản nháp Word]',
        '- Đầu ra chuẩn công ty mong muốn: [Định dạng, giọng văn, các điều khoản bắt buộc]',
        '',
        'Hãy thiết kế trọn bộ System Prompt chuẩn sản xuất gồm 6 khối:',
        '1. ROLE & MISSION (Vai trò và giới hạn quyền hạn rõ ràng).',
        '2. INPUT GATE (Nếu nhân viên cung cấp thiếu thông tin quan trọng, AI phải hỏi tối đa 3 câu trắc nghiệm trước khi làm).',
        '3. STEP-BY-STEP SOP (Quy trình xử lý tuần tự từng bước).',
        '4. OUTPUT TEMPLATE (Khung biểu mẫu cố định sẵn sàng copy gửi khách/sếp).',
        '5. GUARDRAILS (5 điều cấm tuyệt đối: không bịa giá, không cam kết ngoài chính sách, không lộ dữ liệu nhạy cảm).',
        '6. 3 CA TEST MẪU (1 ca chuẩn, 1 ca thiếu dữ liệu, 1 ca bẫy biên) để tôi kiểm thử trợ lý ngay.',
        '```',
        '',
        '## 2. Khuôn Chế Tác Mini-App / Bảng Điều Khiển HTML 1 File Trong 15 Phút (0% Code)',
        '```text',
        'Hãy tạo cho tôi một ứng dụng Web 1 file HTML duy nhất (chạy thẳng trên trình duyệt máy tính & điện thoại không cần cài đặt server) để giải quyết bài toán:',
        '- Mục đích công cụ: [VD: Máy tính chiết khấu & lợi nhuận đơn hàng cho Sales / Bảng tính KPI & thưởng nhóm]',
        '- Các ô nhập liệu: [Liệt kê 4–6 thông số đầu vào]',
        '- Công thức tính & cảnh báo: [VD: Cảnh báo đỏ nếu biên lợi nhuận < 18%]',
        '',
        'Yêu cầu kỹ thuật & giao diện:',
        '1. Giao diện sáng, sang trọng, chữ rõ nét trên điện thoại 390px, không tràn ngang.',
        '2. Có nút "Nhập dữ liệu mẫu", nút "Đặt lại", nút "Xuất kết quả ra CSV / Copy báo cáo Zalo".',
        '3. Lưu tự động lịch sử 10 lần tính gần nhất vào localStorage của trình duyệt.',
        '4. Kiểm tra kỹ toàn bộ công thức toán học (0 lỗi chia cho 0, định dạng tiền tệ VNĐ có dấu chấm phân cách nghìn).',
        '```',
        '',
        '## 3. Khuôn Nối Chuỗi Tự Động Google Forms → Google Sheets → Gmail (Apps Script 0₫)',
        '```text',
        'Viết mã Google Apps Script hoàn chỉnh kèm hướng dẫn dán từng bước cho người không biết lập trình:',
        '- Khi có dòng mới từ Google Form hoặc cập nhật trạng thái cột [Cột X = "Đã duyệt"] trong tab "[Tên Tab]" của Google Sheet:',
        '  1. Tự động kiểm tra dữ liệu hợp lệ và chống gửi trùng (ghi dấu thời gian vào cột "[Trạng thái gửi]").',
        '  2. Tự động điền thông tin vào mẫu Email HTML chuyên nghiệp và gửi riêng 1–1 cho từng email người nhận (0 lộ danh sách email chéo).',
        '  3. Ghi nhật ký thành công / lỗi vào tab "Log" để dễ kiểm tra.',
        '- Đính kèm hướng dẫn 4 bước cài Trigger tự động và cách tạm dừng trong 10 giây khi cần.',
        '```'
      ].join('\n')
    }
  };

  function getPlaybook(code) {
    return PLAYBOOKS[String(code || '')] || PLAYBOOKS['VAULT-PROMPT-01'];
  }

  function downloadPlaybook(code, opts) {
    var pb = getPlaybook(code);
    var o = opts || {};
    var customUrl = String(o.customUrl || '').trim();
    if (customUrl && /^https?:\/\//i.test(customUrl)) {
      try { window.open(customUrl, '_blank', 'noopener'); } catch (e) {}
    }
    var md = pb.content_md;
    var bytes = md ? new Blob([md], { type: 'text/markdown;charset=utf-8' }).size : 0;
    try {
      window.__gbLastVaultDownload = {
        code: pb.code,
        filename: pb.filename,
        bytes: bytes,
        customUrl: customUrl,
        preview: md.slice(0, 160),
        at: Date.now()
      };
      var blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.href = url;
      a.download = pb.filename;
      a.style.display = 'none';
      document.body.appendChild(a);
      a.click();
      setTimeout(function () {
        try { document.body.removeChild(a); URL.revokeObjectURL(url); } catch (e2) {}
      }, 450);
    } catch (e) {}
    return { ok: true, code: pb.code, filename: pb.filename, bytes: bytes };
  }

  function renderPerkModal(React, ctx) {
    if (!React || !ctx || !ctx.mode) return null;
    var h = React.createElement;
    var en = !!ctx.en;
    var fM = "'Montserrat',Arial,sans-serif";
    var mode = ctx.mode; // 'live_case' | 'pin_48h'
    var busy = !!ctx.busy;
    var err = String(ctx.err || '');

    return h('div', {
      'data-perk-modal': mode,
      onClick: function () { if (!busy && ctx.onClose) ctx.onClose(); },
      style: {
        position: 'fixed', inset: 0, zIndex: 'var(--gb-z-modal)',
        background: 'rgba(58,44,34,.55)', display: 'flex', alignItems: 'center',
        justifyContent: 'center', padding: '18px', boxSizing: 'border-box'
      }
    },
      h('div', {
        onClick: function (e) { e.stopPropagation(); },
        style: {
          width: '100%', maxWidth: '520px', background: '#F7F2EB',
          borderRadius: '20px', padding: '22px 24px', boxSizing: 'border-box',
          boxShadow: '0 18px 48px rgba(58,44,34,.32)', border: '1px solid #E3D8C8',
          fontFamily: fM, color: '#3A2C22'
        }
      },
        h('div', { style: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '10px', marginBottom: '10px' } },
          h('div', { style: { fontSize: '16px', fontWeight: 800, lineHeight: 1.3 } },
            mode === 'live_case'
              ? (en ? 'Priority 1-on-1 Live Room Case Review' : 'Gửi Case Ưu Tiên Sửa 1–1 Trên Live Room')
              : (en ? 'Pin Your Share Post to Top of Class Feed (48h)' : 'Ghim Bài Vinh Danh Đầu Cộng Đồng Lớp (48h)')
          ),
          h('button', {
            type: 'button',
            'data-perk': 'close',
            onClick: function () { if (!busy && ctx.onClose) ctx.onClose(); },
            style: {
              width: '30px', height: '30px', borderRadius: '50%', border: '1px solid #D9CDBC',
              background: '#FCFAF6', color: '#6B5044', fontSize: '15px', fontWeight: 800, cursor: 'pointer'
            }
          }, '×')
        ),
        h('div', { style: { fontSize: '12px', fontWeight: 600, color: '#6B5044', lineHeight: 1.55, marginBottom: '12px' } },
          mode === 'live_case'
            ? (en
              ? ('Unused tickets: ' + (ctx.avail || 0) + ' · Describe your real work problem or prompt so the Teacher prioritizes calling you on Stage in the next Live Room.')
              : ('Vé khả dụng: ' + (ctx.avail || 0) + ' vé · Mô tả ngắn bài toán doanh nghiệp / prompt cần sửa để Giảng viên gọi chiếu màn ưu tiên trong buổi Live Room.'))
            : (en
              ? ('Unused tickets: ' + (ctx.avail || 0) + ' · Pick one of your published Community posts to pin at the top of the class feed for 48 hours.')
              : ('Thẻ khả dụng: ' + (ctx.avail || 0) + ' thẻ · Chọn 1 bài bạn đã đăng trên Cộng đồng để ghim nổi bật lên đầu bảng tin lớp trong 48 giờ.'))
        ),
        err ? h('div', {
          'data-perk': 'err',
          style: { background: '#E6BCB2', color: '#3A2C22', borderRadius: '10px', padding: '8px 12px', fontSize: '11.5px', fontWeight: 700, marginBottom: '10px' }
        }, err) : null,
        mode === 'live_case'
          ? h('div', { style: { display: 'flex', flexDirection: 'column', gap: '10px' } },
              h('textarea', {
                'data-perk': 'case-note',
                rows: 4,
                maxLength: 380,
                value: ctx.note || '',
                onChange: function (e) { if (ctx.onNoteChange) ctx.onNoteChange(e.target.value); },
                placeholder: en
                  ? 'Example: Need 1-on-1 review on our Q1 mini-wholesaler incentive prompt & KPI sheet...'
                  : 'Ví dụ: Nhờ thầy sửa giúp khung Prompt phân bổ thưởng đại lý Q1 & bảng lọc báo cáo chi phí...',
                style: {
                  width: '100%', boxSizing: 'border-box', background: '#FCFAF6', border: '1px solid #D9CDBC',
                  borderRadius: '12px', padding: '10px 12px', fontFamily: fM, fontSize: '12.5px',
                  lineHeight: 1.5, color: '#3A2C22', resize: 'vertical'
                }
              }),
              h('button', {
                type: 'button',
                'data-perk': 'submit-case',
                disabled: busy || !(ctx.avail > 0),
                onClick: function () { if (ctx.onSubmitCase) ctx.onSubmitCase(); },
                style: {
                  width: '100%', background: (ctx.avail > 0) ? '#3A2C22' : '#B3A595', color: '#F2CE73',
                  border: 'none', borderRadius: '999px', padding: '11px 16px', fontFamily: fM,
                  fontSize: '12.5px', fontWeight: 800, cursor: (ctx.avail > 0 && !busy) ? 'pointer' : 'default'
                }
              }, busy
                ? (en ? 'Submitting to Teacher Queue...' : 'Đang gửi vào Hàng đợi Giáo viên...')
                : (en ? 'Send to Priority Live Room Queue →' : 'Gửi vào Hàng đợi Ưu tiên Live Room →'))
            )
          : h('div', { style: { display: 'flex', flexDirection: 'column', gap: '8px', maxHeight: '260px', overflowY: 'auto' } },
              (Array.isArray(ctx.myPosts) && ctx.myPosts.length > 0)
                ? ctx.myPosts.map(function (p) {
                    return h('div', {
                      key: p.id,
                      style: {
                        display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '10px',
                        background: '#FCFAF6', border: '1px solid #E3D8C8', borderRadius: '12px', padding: '10px 12px'
                      }
                    },
                      h('div', { style: { minWidth: 0, flex: 1 } },
                        h('div', { style: { fontSize: '12.5px', fontWeight: 800, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' } }, p.title || p.id),
                        h('div', { style: { fontSize: '10.5px', fontWeight: 700, color: '#6F6152', marginTop: '2px' } }, p.pinned ? (en ? 'Currently pinned 48h' : 'Đang ghim nổi bật 48h') : (p.meta || ''))
                      ),
                      h('button', {
                        type: 'button',
                        'data-perk-pin-post': p.id,
                        disabled: busy || !(ctx.avail > 0) || !!p.pinned,
                        onClick: function () { if (ctx.onPinPost) ctx.onPinPost(p.id); },
                        style: {
                          background: p.pinned ? '#ECD8AC' : ((ctx.avail > 0) ? '#3A2C22' : '#B3A595'),
                          color: p.pinned ? '#3A2C22' : '#F2CE73', border: 'none', borderRadius: '999px',
                          padding: '7px 13px', fontFamily: fM, fontSize: '11px', fontWeight: 800,
                          cursor: (!p.pinned && ctx.avail > 0 && !busy) ? 'pointer' : 'default', whiteSpace: 'nowrap'
                        }
                      }, p.pinned ? (en ? '✓ Pinned' : '✓ Đã ghim') : (en ? 'Pin 48h →' : 'Ghim 48h →'))
                    );
                  })
                : h('div', { style: { background: '#FCFAF6', border: '1px dashed #D9CDBC', borderRadius: '12px', padding: '14px', textAlign: 'center', fontSize: '12px', fontWeight: 600, color: '#6F6152' } },
                    h('div', { style: { marginBottom: '8px' } }, en ? 'You have no published Community posts yet.' : 'Bạn chưa có bài chia sẻ nào trên Cộng đồng.'),
                    h('button', {
                      type: 'button',
                      onClick: function () { if (ctx.onGoCommunity) ctx.onGoCommunity(); },
                      style: { background: '#3A2C22', color: '#FFFFFF', border: 'none', borderRadius: '999px', padding: '8px 16px', fontFamily: fM, fontSize: '11.5px', fontWeight: 800, cursor: 'pointer' }
                    }, en ? 'Write a Share Post Now →' : 'Viết bài Chia sẻ ngay →')
                  )
            ),
        (Array.isArray(ctx.myRequests) && ctx.myRequests.length > 0)
          ? h('div', { style: { marginTop: '14px', paddingTop: '12px', borderTop: '1px solid #E3D8C8' } },
              h('div', { style: { fontSize: '10.5px', fontWeight: 800, letterSpacing: '.08em', textTransform: 'uppercase', color: '#6F6152', marginBottom: '6px' } },
                en ? 'Recent Perk History' : 'Lịch sử Vé đặc quyền gần đây'
              ),
              ctx.myRequests.slice(0, 3).map(function (r) {
                var done = r.status === 'done';
                return h('div', {
                  key: r.req_id,
                  style: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', fontSize: '11.5px', padding: '5px 0' }
                },
                  h('span', { style: { flex: 1, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', fontWeight: 600 } }, r.note || r.target_id || r.kind),
                  h('span', {
                    style: {
                      background: done ? '#ECD8AC' : '#EDE4D8', color: '#3A2C22',
                      borderRadius: '999px', padding: '2px 9px', fontSize: '10px', fontWeight: 800, whiteSpace: 'nowrap'
                    }
                  }, done ? (en ? '✓ Reviewed' : '✓ Đã sửa') : (r.kind === 'pin_48h' ? (en ? 'Pinned 48h' : 'Đang ghim 48h') : (en ? 'Queued' : 'Đang chờ GV')))
                );
              })
            )
          : null
      )
    );
  }

  function renderShopPerkAct(React, ctx) {
    if (!React || !ctx || !ctx.owned) return null;
    var h = React.createElement, en = !!ctx.en, id = String(ctx.id || ''), fM = "'Montserrat',Arial,sans-serif", pc = ctx.pc || {};
    var pill = function (bg, fg, pad, fs, ex) { return Object.assign({ background: bg, color: fg, borderRadius: '999px', padding: pad, fontSize: fs, fontWeight: 800, whiteSpace: 'nowrap' }, ex || {}); };
    var btn = function (bg, fg, pad, fs, bd) { return { background: bg, color: fg, border: bd, borderRadius: '999px', padding: pad, fontFamily: fM, fontSize: fs, fontWeight: 800, cursor: 'pointer', whiteSpace: 'nowrap' }; };
    if (id === 'SHIELD-7D') {
      var n = Math.max(0, Number(pc.shieldAvail) || 0);
      return h('span', { 'data-shop-shield': 'active', style: pill('#FBF4E6', '#3A2C22', '5px 11px', '10.5px', { border: '1px solid #C9A24E' }) },
        en ? ('Active ×' + n + ' · Bridges 1 missed day') : ('Đang bảo vệ ×' + n + ' · Chắn 1 ngày quên'));
    }
    if (id === 'PERK-LIVE-CASE') {
      return h('span', { style: { display: 'inline-flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' } },
        h('button', { type: 'button', 'data-shop-perk': 'PERK-LIVE-CASE', onClick: ctx.onOpenLiveCase, style: btn('#3A2C22', '#F2CE73', '7px 13px', '11px', 'none') },
          en ? ('Submit 1-on-1 Case (' + (pc.liveCaseAvail != null ? pc.liveCaseAvail : 1) + ') →') : ('Gửi Case sửa 1–1 (' + (pc.liveCaseAvail != null ? pc.liveCaseAvail : 1) + ') →')),
        h('button', { type: 'button', 'data-shop-buy-more': 'PERK-LIVE-CASE', onClick: ctx.onBuyMorePts, style: btn('#FCFAF6', '#3A2C22', '6px 11px', '10.5px', '1px solid #D9CDBC') },
          en ? '＋ Get more' : '＋ Đổi thêm'));
    }
    if (id === 'PERK-PIN-48H') {
      return h('span', { style: { display: 'inline-flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' } },
        h('button', { type: 'button', 'data-shop-perk': 'PERK-PIN-48H', onClick: ctx.onOpenPin48h, style: btn('#3A2C22', '#F2CE73', '7px 13px', '11px', 'none') },
          en ? ('Pick Post to Pin 48h (' + (pc.pin48hAvail != null ? pc.pin48hAvail : 1) + ') →') : ('Chọn bài Ghim 48h (' + (pc.pin48hAvail != null ? pc.pin48hAvail : 1) + ') →')),
        h('button', { type: 'button', 'data-shop-buy-more': 'PERK-PIN-48H', onClick: ctx.onBuyMoreSoc, style: btn('#FCFAF6', '#3A2C22', '6px 11px', '10.5px', '1px solid #D9CDBC') },
          en ? '＋ Get more' : '＋ Đổi thêm'));
    }
    if (/^VAULT-PROMPT-0[1-3]$/.test(id)) {
      return h('button', { type: 'button', 'data-shop-vault': id, onClick: ctx.onDownloadVault, style: btn('#3A2C22', '#F2CE73', '7px 14px', '11px', 'none') },
        en ? '⬇ Download Playbook (.MD)' : '⬇ Tải Khuôn Prompt (.MD)');
    }
    return null;
  }

  function renderLiveCaseQueue(React, ctx) {
    if (!React || !ctx || !Array.isArray(ctx.pending) || ctx.pending.length === 0) return null;
    var h = React.createElement, en = !!ctx.en, surface = ctx.surface || 'teacher', fM = "'Montserrat',Arial,sans-serif";
    return h('div', {
      'data-tperk': 'live-queue',
      'data-tperk-surface': surface,
      style: { background: '#FBF4E6', border: '1px solid #C9A24E', borderRadius: '16px', padding: surface === 'live' ? '12px 16px' : '15px 18px', marginBottom: surface === 'live' ? '14px' : '0', boxShadow: '0 2px 8px rgba(58,44,34,.08)' }
    },
      h('div', { style: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '10px', marginBottom: '8px', flexWrap: 'wrap' } },
        h('div', { style: { display: 'inline-flex', alignItems: 'center', gap: '7px', fontSize: '13px', fontWeight: 800, color: '#3A2C22' } },
          ctx.iconEl || null,
          h('span', null, en ? ('Priority 1-on-1 Case Queue (' + ctx.pending.length + ')') : ('Hàng đợi Vé sửa Case 1–1 ưu tiên (' + ctx.pending.length + ')'))
        ),
        h('span', { style: { background: '#3A2C22', color: '#F2CE73', borderRadius: '999px', padding: '3px 10px', fontSize: '10.5px', fontWeight: 800, whiteSpace: 'nowrap' } }, en ? 'Redeemed from Shop' : 'Học viên đổi từ Shop')
      ),
      h('div', { style: { display: 'flex', flexDirection: 'column', gap: '7px' } },
        ctx.pending.slice(0, 6).map(function (r) {
          var busy = ctx.busyId === r.req_id;
          return h('div', {
            key: r.req_id,
            'data-tperk-row': r.req_id,
            style: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '10px', background: '#FCFAF6', border: '1px solid #E3D8C8', borderRadius: '12px', padding: '9px 12px', flexWrap: 'wrap' }
          },
            h('div', { style: { flex: '1 1 220px', minWidth: 0 } },
              h('div', { style: { display: 'inline-flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' } },
                h('span', { style: { background: '#ECD8AC', color: '#3A2C22', borderRadius: '999px', padding: '2px 8px', fontSize: '10px', fontWeight: 800 } }, ctx.cellShortOf ? ctx.cellShortOf(r.cell) : '#01'),
                h('strong', { style: { fontSize: '12.5px', fontWeight: 800, color: '#3A2C22' } }, r.learner_name || (en ? 'Learner' : 'Học viên')),
                r.cohort_name ? h('span', { style: { fontSize: '11px', fontWeight: 700, color: '#6F6152' } }, '· ' + r.cohort_name) : null
              ),
              h('div', { style: { fontSize: '12px', fontWeight: 600, color: '#6B5044', marginTop: '3px', lineHeight: 1.45 } }, r.note || '')
            ),
            h('button', {
              type: 'button',
              'data-tperk-done': r.req_id,
              disabled: busy,
              onClick: function () { if (ctx.onDone) ctx.onDone(r.req_id); },
              style: { background: '#3A2C22', color: '#F2CE73', border: 'none', borderRadius: '999px', padding: '7px 13px', fontFamily: fM, fontSize: '11px', fontWeight: 800, cursor: 'pointer', whiteSpace: 'nowrap' }
            }, busy ? (en ? 'Saving…' : 'Đang lưu…') : (en ? '✓ Done 1-on-1' : '✓ Đã sửa xong'))
          );
        })
      )
    );
  }

  async function submitLiveCase(app) {
    var s = app.state, en = s.lang === 'en';
    if (s.perkBusy) return;
    var note = String(s.perkNoteDraft || '').replace(/\s+/g, ' ').trim();
    if (note.length < 6) {
      app.setState({ perkErr: en ? 'Please describe your case in at least 6 characters.' : 'Vui lòng mô tả ngắn Case cần sửa (tối thiểu 6 ký tự).' });
      return;
    }
    var pc = app.perkCreditsComputed();
    if (pc.liveCaseAvail <= 0) {
      app.setState({ perkErr: en ? 'No unused 1-on-1 Case tickets available.' : 'Bạn đã dùng hết Vé sửa Case 1–1 hiện có.' });
      return;
    }
    if (!app.isCloud()) {
      var req = { req_id: 'demo_pk_' + Date.now().toString(36), kind: 'live_case', note: note, status: 'pending', created_at: new Date().toISOString() };
      app.setState(function (st) {
        return {
          demoLiveCaseCount: Math.max(0, (Number(st.demoLiveCaseCount) || 1) - 1),
          demoPerkRequests: [req].concat(st.demoPerkRequests || []),
          perkModal: null, perkNoteDraft: '', perkErr: ''
        };
      });
      app.celebrate(en ? '✓ Sent to Teacher Priority Live Room Queue!' : '✓ Đã gửi Case vào Hàng đợi Ưu tiên Live Room của Giảng viên!');
      return;
    }
    app.setState({ perkBusy: true, perkErr: '' });
    try {
      if (app.cloudQueue().length > 0) await app.flushCloud();
      var prim = app.primaryLearnerCohort();
      var cid = (prim && prim.cohort_id) || 'all';
      var d = await app.api('perk_redeem', { kind: 'live_case', note: note, cohort_id: cid });
      if (d && d.ok) {
        app.setState({ cloudPerkCredits: d.perkCredits || s.cloudPerkCredits, perkBusy: false, perkModal: null, perkNoteDraft: '', perkErr: '' });
        app.celebrate(en ? '✓ Sent to Teacher Priority Live Room Queue!' : '✓ Đã gửi Case vào Hàng đợi Ưu tiên Live Room của Giảng viên!');
        return;
      }
      var errCode = (d && d.error) || 'error';
      var msg = errCode === 'note_too_short'
        ? (en ? 'Please describe your case in at least 6 characters.' : 'Mô tả Case quá ngắn (cần tối thiểu 6 ký tự).')
        : (en ? 'Could not redeem ticket (' + errCode + ').' : 'Chưa gửi được vé (' + errCode + ').');
      var patch = { perkBusy: false, perkErr: msg };
      if (d && d.perkCredits) patch.cloudPerkCredits = d.perkCredits;
      app.setState(patch);
    } catch (e) {
      app.setState({ perkBusy: false, perkErr: en ? 'Offline — please check your connection.' : 'Mất kết nối mạng — vui lòng thử lại.' });
    }
  }

  async function pinPost48h(app, postId) {
    var s = app.state, en = s.lang === 'en', pid = String(postId || '').trim();
    if (!pid || s.perkBusy) return;
    var pc = app.perkCreditsComputed();
    if (pc.pin48hAvail <= 0) {
      app.celebrate(en ? 'Redeem a 48h Top-Pin Pass in Shop first!' : 'Hãy đổi Thẻ Ghim 48h trong Shop trước nhé!');
      return;
    }
    if (!app.isCloud()) {
      var req = { req_id: 'demo_pin_' + Date.now().toString(36), kind: 'pin_48h', target_id: pid, note: pid, status: 'active', created_at: new Date().toISOString() };
      app.setState(function (st) {
        return {
          demoPin48hCount: Math.max(0, (Number(st.demoPin48hCount) || 1) - 1),
          demoPinnedPostId: pid,
          demoPerkRequests: [req].concat(st.demoPerkRequests || []),
          perkModal: null, perkErr: ''
        };
      });
      app.celebrate(en ? '✓ Post pinned to top of Class Feed for 48 hours!' : '✓ Đã ghim bài chia sẻ lên đầu Cộng đồng Lớp trong 48 giờ!');
      return;
    }
    app.setState({ perkBusy: true, perkErr: '' });
    try {
      if (app.cloudQueue().length > 0) await app.flushCloud();
      var d = await app.api('perk_redeem', { kind: 'pin_48h', post_id: pid });
      if (d && d.ok) {
        var expIso = String(d.pinned_until || new Date(Date.now() + 48 * 3600000).toISOString());
        var nextFeed = Array.isArray(s.cloudFeed)
          ? s.cloudFeed.map(function (x) { return (x && x.post && x.post.id === pid) ? Object.assign({}, x, { pinned_until: expIso }) : x; })
          : s.cloudFeed;
        app.setState({ cloudPerkCredits: d.perkCredits || s.cloudPerkCredits, cloudFeed: nextFeed, perkBusy: false, perkModal: null, perkErr: '' });
        app.loadFeed(true);
        app.celebrate(en ? '✓ Post pinned to top of Class Feed for 48 hours!' : '✓ Đã ghim bài chia sẻ lên đầu Cộng đồng Lớp trong 48 giờ!');
        return;
      }
      var errCode = (d && d.error) || 'error';
      var patch = { perkBusy: false, perkErr: en ? ('Could not pin post (' + errCode + ').') : ('Chưa ghim được bài (' + errCode + ').') };
      if (d && d.perkCredits) patch.cloudPerkCredits = d.perkCredits;
      app.setState(patch);
    } catch (e) {
      app.setState({ perkBusy: false, perkErr: en ? 'Offline — please check your connection.' : 'Mất kết nối mạng — vui lòng thử lại.' });
    }
  }

  async function markPerkDone(app, reqId) {
    var s = app.state, en = s.lang === 'en';
    if (!reqId || s.perkDoneBusyId || !app.isCloud()) return;
    app.setState({ perkDoneBusyId: reqId });
    try {
      var d = await app.api('perk_done', { req_id: reqId });
      if (d && d.ok) {
        app.setState({
          cloudTeacherPerkQueue: Array.isArray(d.items) ? d.items : (s.cloudTeacherPerkQueue || []).map(function (x) { return x.req_id === reqId ? Object.assign({}, x, { status: 'done' }) : x; }),
          perkDoneBusyId: ''
        });
        app.celebrate(en ? '✓ Marked 1-on-1 Case as reviewed & notified learner!' : '✓ Đã hoàn tất sửa Case 1–1 & báo Chuông cho học viên!');
        return;
      }
      app.setState({ perkDoneBusyId: '' });
    } catch (e) {
      app.setState({ perkDoneBusyId: '' });
    }
  }

  if (typeof window !== 'undefined') {
    window.GobitaMagnetVault = {
      VERSION: '2.0.0',
      PLAYBOOKS: PLAYBOOKS,
      getPlaybook: getPlaybook,
      downloadPlaybook: downloadPlaybook,
      renderPerkModal: renderPerkModal,
      renderShopPerkAct: renderShopPerkAct,
      renderLiveCaseQueue: renderLiveCaseQueue,
      submitLiveCase: submitLiveCase,
      pinPost48h: pinPost48h,
      markPerkDone: markPerkDone
    };
  }
})();
