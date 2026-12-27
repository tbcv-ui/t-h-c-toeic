import type { DailyTestSet, ToeicQuestion } from '../types';
import {
  FOUNDATION_AND_INTERMEDIATE_QUESTIONS,
  FOUNDATION_AND_INTERMEDIATE_SETS,
} from './questionsFoundation';

const ADVANCED_TOEIC_QUESTIONS: Omit<ToeicQuestion, 'level'>[] = [
  // SET 1 — Balanced Daily Mix (12 questions: 5 Listening, 7 Reading)
  {
    id: 'q1_l2_1',
    section: 'listening',
    part: 2,
    targetSkill: 'Phản xạ gián tiếp',
    audioScript:
      'Question: Have you had a chance to review the amended vendor agreement yet? ' +
      'A. The vendor delivers every Thursday morning. ' +
      'B. I am waiting for Legal to flag the liability clause first. ' +
      'C. No, the conference room is booked until noon.',
    prompt: 'Listen to the question and choose the most appropriate response.',
    options: [
      'The vendor delivers every Thursday morning.',
      'I am waiting for Legal to flag the liability clause first.',
      'No, the conference room is booked until noon.',
      'Yes, I agreed to attend the ceremony.',
    ],
    correctIndex: 1,
    explanation:
      'Câu hỏi Part 2 band 850 thường tránh trả lời trực tiếp "Yes/No". Nói rằng đang chờ phòng Pháp chế rà soát điều khoản trách nhiệm trước là cách giải thích gián tiếp tự nhiên cho việc chưa xem xong. Phương án A lặp từ "vendor", phương án D lặp từ "agreed" để đánh lạc hướng.',
    relatedWordIds: ['v_amend', 'v_liability', 'v_clause'],
  },
  {
    id: 'q1_l2_2',
    section: 'listening',
    part: 2,
    targetSkill: 'Câu hỏi phủ định / Đề xuất',
    audioScript:
      'Question: Shouldn’t we expedite the shipment to Osaka before the holiday closure? ' +
      'A. Actually, they received the consignment yesterday afternoon. ' +
      'B. It is located adjacent to the main pier. ' +
      'C. Approximately twelve crates per pallet.',
    prompt: 'Listen to the negative question and select the best reply.',
    options: [
      'Actually, they received the consignment yesterday afternoon.',
      'It is located adjacent to the main pier.',
      'Approximately twelve crates per pallet.',
      'Next Monday after lunch is fine.',
    ],
    correctIndex: 0,
    explanation:
      'Câu hỏi phủ định ("Shouldn’t we...?") dùng để đề xuất một hành động. Đáp án A phản hồi lịch sự bằng cách đính chính tiền đề: lô hàng đã đến nơi từ chiều qua nên không cần gửi hỏa tốc nữa.',
    relatedWordIds: ['v_expedite', 'v_adjacent'],
  },
  {
    id: 'q1_l3_1',
    section: 'listening',
    part: 3,
    targetSkill: 'Mục đích & bước tiếp theo',
    audioScript:
      'Woman: Hi David, did the accounting team reconcile the April travel ledger? ' +
      'Man: Almost, Elena. They noticed a $340 discrepancy between your hotel invoice and the approved budget. ' +
      'Woman: Oh, that must be the late checkout charge from the rescheduled flight. I will forward the airline delay notice so they can reimburse the full amount.',
    prompt: 'What does the woman say she will send to accounting?',
    options: [
      'A revised quarterly budget proposal',
      'Documentation confirming a flight delay',
      'Her original hotel reservation number',
      'A signed authorization from David',
    ],
    correctIndex: 1,
    explanation:
      'Elena giải thích khoản chênh lệch $340 là do chuyến bay bị dời nên phải trả phòng muộn, và nói rõ sẽ gửi "airline delay notice". Đáp án B paraphrase cụm này thành "Documentation confirming a flight delay".',
    relatedWordIds: ['v_reconcile', 'v_discrepancy', 'v_reimburse'],
  },
  {
    id: 'q1_l3_2',
    section: 'listening',
    part: 3,
    targetSkill: 'Suy luận từ ngữ điệu',
    audioScript:
      'Man: We only have two weeks left before the Singapore trade expo. Is the booth design finalized? ' +
      'Woman: The layout is tentative because our supplier still hasn’t confirmed whether the modular lighting panels will clear customs in time. ' +
      'Man: In that case, let’s ask the events vendor about renting local display lamps as a backup.',
    prompt: 'What do the speakers decide to do?',
    options: [
      'Postpone the trade expo by two weeks',
      'Order additional modular lighting from overseas',
      'Prepare a contingency option with a local vendor',
      'Cancel the booth display entirely',
    ],
    correctIndex: 2,
    explanation:
      'Người đàn ông đề nghị thuê đèn trưng bày tại địa phương "as a backup" (làm phương án dự phòng), khớp trực tiếp với cụm "Prepare a contingency option with a local vendor".',
    relatedWordIds: ['v_tentative', 'v_contingency'],
  },
  {
    id: 'q1_l4_1',
    section: 'listening',
    part: 4,
    targetSkill: 'Chi tiết trong thông báo',
    audioScript:
      'Good morning, everyone. Before we adjourn today’s operations briefing, I want to remind all warehouse supervisors that attendance at Thursday’s forklift safety workshop is mandatory. Because we are consolidating inventory from the East Annex starting next Monday, every team lead must complete the certification refresh by Friday at 5:00 p.m.',
    prompt: 'Why is the Thursday workshop especially urgent right now?',
    options: [
      'A regional safety auditor arrives on Thursday morning',
      'Inventory from another facility is being combined next week',
      'New electric forklifts are being auctioned on Friday',
      'The East Annex will close permanently after the briefing',
    ],
    correctIndex: 1,
    explanation:
      'Người nói nêu lý do buổi tập huấn bắt buộc trở nên gấp: "Because we are consolidating inventory from the East Annex starting next Monday." Đáp án B diễn đạt lại chính xác cụm "consolidating inventory".',
    relatedWordIds: ['v_adjourn', 'v_mandatory', 'v_consolidate'],
  },
  {
    id: 'q1_r5_1',
    section: 'reading',
    part: 5,
    targetSkill: 'Thức giả định (Subjunctive)',
    prompt: 'The revised procurement policy stipulates that every department head ______ supporting quotes before authorizing purchases over $5,000.',
    options: ['submits', 'submit', 'submitted', 'has submitted'],
    correctIndex: 1,
    explanation:
      'Sau các động từ yêu cầu/quy định ("stipulate", "mandate", "require", "request") + "that", động từ luôn chia ở dạng nguyên mẫu không "to" (thức giả định) bất kể chủ ngữ số ít: "every department head submit". Phương án A ("submits") là bẫy phổ biến nhất ở mức 750.',
    relatedWordIds: ['v_stipulate'],
  },
  {
    id: 'q1_r5_2',
    section: 'reading',
    part: 5,
    targetSkill: 'Cụm giới từ cố định',
    prompt: 'All subcontracted laboratories must operate strictly ______ compliance with ISO quality benchmarks throughout the trial period.',
    options: ['on', 'at', 'in', 'to'],
    correctIndex: 2,
    explanation:
      'Ghi nhớ cặp cấu trúc: động từ "comply WITH" và cụm giới từ "IN compliance WITH". Vì phía sau là danh từ "compliance", giới từ bắt buộc phải là "in".',
    relatedWordIds: ['v_comply'],
  },
  {
    id: 'q1_r5_3',
    section: 'reading',
    part: 5,
    targetSkill: 'Từ vựng theo ngữ cảnh',
    prompt: 'By adopting automated scheduling software, Northgate Logistics expects to ______ warehouse dispatch times by nearly 25 percent.',
    options: ['adjourn', 'streamline', 'fluctuate', 'endorse'],
    correctIndex: 1,
    explanation:
      'Áp dụng phần mềm tự động đi kèm kết quả giảm 25% thời gian xuất kho cho thấy mục tiêu tối ưu hóa quy trình. "Streamline" (tinh gọn, làm nhanh hơn) là lựa chọn duy nhất hợp nghĩa với "dispatch times".',
    relatedWordIds: ['v_streamline'],
  },
  {
    id: 'q1_r5_4',
    section: 'reading',
    part: 5,
    targetSkill: 'Liên từ vs. Giới từ',
    prompt: '______ volatile raw-material prices during the second quarter, Halcyon Packaging exceeded its annual operating profit forecast.',
    options: ['Although', 'Even though', 'Despite', 'However'],
    correctIndex: 2,
    explanation:
      'Sau chỗ trống là một cụm danh từ ("volatile raw-material prices..."), KHÔNG có động từ chia thì. "Although/Even though" cần mệnh đề đầy đủ (S + V), còn "However" là trạng từ liên kết. Chỉ có giới từ "Despite" đi được với cụm danh từ.',
    relatedWordIds: ['v_volatile'],
  },
  {
    id: 'q1_r6_1',
    section: 'reading',
    part: 6,
    targetSkill: 'Liên kết câu đoạn văn',
    passageTitle: 'Internal Memorandum — Travel Policy Update',
    passageMeta: 'To: All Regional Staff · From: Finance Operations · Date: March 14',
    passage:
      'Beginning April 1, the Finance team will transition to a digital expense submission platform. Employees seeking reimbursement for client meals or intercity rail fares should upload itemized receipts within ten business days of returning from a trip. [ ______ ]. Paper envelopes placed in the mailroom drop-box will no longer be processed after April 15.',
    prompt: 'Which sentence best fits the blank to connect the paragraph smoothly?',
    options: [
      'Managers may still approve annual vacation requests on paper.',
      'This upgrade will eliminate manual data entry and shorten payout cycles to five days.',
      'The mailroom will relocate adjacent to the north lobby in June.',
      'Employees are encouraged to attend the voluntary photography club.',
    ],
    correctIndex: 1,
    explanation:
      'Phương án B nối tiếp ý giới thiệu nền tảng điện tử ở đầu đoạn (bỏ nhập liệu thủ công, rút ngắn thời gian hoàn phí) và dẫn dắt hợp lý sang câu cuối về việc ngừng nhận phong bì giấy.',
    relatedWordIds: ['v_reimburse', 'v_adjacent'],
  },
  {
    id: 'q1_r7_1',
    section: 'reading',
    part: 7,
    targetSkill: 'Suy luận & Paraphrase',
    passageTitle: 'Email Notice — Supplier Terms Amendment',
    passageMeta: 'From: c.miller@harborfreight-supply.example · Subject: Revised Q3 Delivery Clause',
    passage:
      'Dear Partner,\n\nDue to seasonal port congestion along the Pacific corridor, Harbor Supply will temporarily allocate priority container slots to accounts holding multi-year agreements. Standard single-order clients may experience dispatch intervals fluctuating between six and nine business days.\n\nIf you wish to lock in guaranteed 72-hour handling for urgent shipments, please notify your account representative by May 19 to ratify the expedited-tier addendum. Current orders already cleared through customs will remain unaffected.\n\nBest regards,\nClaire Miller, Director of Operations',
    prompt: 'What is suggested about customers who hold multi-year agreements?',
    options: [
      'They must pay an additional fee to keep existing orders moving.',
      'They receive faster access to shipping capacity during peak delays.',
      'Their current shipments will be delayed by six to nine business days.',
      'They are required to ratify a new contract before May 19.',
    ],
    correctIndex: 1,
    explanation:
      'Thông báo ghi rõ Harbor Supply sẽ ưu tiên slot container ("allocate priority container slots") cho khách có hợp đồng nhiều năm. Điều này ngụ ý họ được ưu tiên tiếp cận công suất vận chuyển nhanh hơn so với khách đặt lẻ.',
    relatedWordIds: ['v_allocate', 'v_fluctuate', 'v_ratify', 'v_expedite'],
  },
  {
    id: 'q1_r7_2',
    section: 'reading',
    part: 7,
    targetSkill: 'Kiểm chứng thông tin chi tiết',
    passageTitle: 'Email Notice — Supplier Terms Amendment',
    passageMeta: 'From: c.miller@harborfreight-supply.example · Subject: Revised Q3 Delivery Clause',
    passage:
      'Dear Partner,\n\nDue to seasonal port congestion along the Pacific corridor, Harbor Supply will temporarily allocate priority container slots to accounts holding multi-year agreements. Standard single-order clients may experience dispatch intervals fluctuating between six and nine business days.\n\nIf you wish to lock in guaranteed 72-hour handling for urgent shipments, please notify your account representative by May 19 to ratify the expedited-tier addendum. Current orders already cleared through customs will remain unaffected.\n\nBest regards,\nClaire Miller, Director of Operations',
    prompt: 'What happens to orders that have already cleared customs?',
    options: [
      'They are automatically upgraded to 72-hour handling.',
      'They will be held until May 19 for review.',
      'They will not be impacted by the updated shipping terms.',
      'They require a new signature from the Director of Operations.',
    ],
    correctIndex: 2,
    explanation:
      'Câu cuối khẳng định trực tiếp: "Current orders already cleared through customs will remain unaffected" — được viết lại thành "will not be impacted by the updated shipping terms."',
    relatedWordIds: ['v_amend'],
  },

  // SET 2 — Reading & Grammar Precision (10 questions)
  {
    id: 'q2_r5_1',
    section: 'reading',
    part: 5,
    targetSkill: 'Mệnh đề quan hệ rút gọn',
    prompt: 'Any invoices ______ after the fifteenth of the month will automatically roll over into the next payment cycle.',
    options: ['receiving', 'received', 'to receive', 'are received'],
    correctIndex: 1,
    explanation:
      'Câu đã có động từ chính là "will automatically roll over", nên chỗ trống cần phân từ rút gọn mệnh đề quan hệ bổ nghĩa cho "invoices". Hóa đơn "được nhận" (bị động: "which are received") nên dùng quá khứ phân từ "received".',
    relatedWordIds: ['v_fiscal'],
  },
  {
    id: 'q2_r5_2',
    section: 'reading',
    part: 5,
    targetSkill: 'Từ loại / Trạng từ',
    prompt: 'Although the pilot program generated ______ modest revenue, executive sponsors endorsed its national rollout for brand visibility.',
    options: ['relative', 'relatively', 'relativity', 'relate'],
    correctIndex: 1,
    explanation:
      'Cần một trạng từ ("relatively") đứng trước để bổ nghĩa cho tính từ "modest". Tính từ "relative" không thể bổ nghĩa trực tiếp cho tính từ khác.',
    relatedWordIds: ['v_endorse'],
  },
  {
    id: 'q2_r5_3',
    section: 'reading',
    part: 5,
    targetSkill: 'Từ vựng thương mại',
    prompt: 'After reviewing the preliminary construction bids, engineers determined that adding a rooftop solar array is both technically and financially ______.',
    options: ['feasible', 'adjacent', 'tentative', 'volatile'],
    correctIndex: 0,
    explanation:
      '"Technically and financially feasible" là cụm collocation chuẩn band 850 mang nghĩa khả thi cả về kỹ thuật lẫn tài chính.',
    relatedWordIds: ['v_feasible'],
  },
  {
    id: 'q2_r5_4',
    section: 'reading',
    part: 5,
    targetSkill: 'Đảo ngữ câu điều kiện',
    prompt: '______ you require clarification regarding the arbitration clause, please contact the legal compliance desk prior to Friday.',
    options: ['Had', 'Should', 'Unless', 'Whether'],
    correctIndex: 1,
    explanation:
      'Trong văn phong thư tín TOEIC trang trọng, "Should you require..." là cấu trúc đảo ngữ của câu điều kiện loại 1 (tương đương "If you require..."). "Had" phải đi cùng quá khứ phân từ (Had you required), còn "Unless/Whether" không dùng đảo ngữ kiểu này.',
    relatedWordIds: ['v_arbitration', 'v_clause'],
  },
  {
    id: 'q2_r5_5',
    section: 'reading',
    part: 5,
    targetSkill: 'Phân biệt nghĩa động từ',
    prompt: 'To ______ the impact of rising freight expenses, the purchasing team negotiated volume discounts with three regional carriers.',
    options: ['mitigate', 'accrue', 'rescind', 'depreciate'],
    correctIndex: 0,
    explanation:
      '"Mitigate the impact" nghĩa là giảm thiểu tác động của một điều bất lợi (chi phí vận chuyển tăng). "Accrue" là tích lũy, "rescind" là hủy bỏ và "depreciate" là khấu hao.',
    relatedWordIds: ['v_mitigate'],
  },
  {
    id: 'q2_r5_6',
    section: 'reading',
    part: 5,
    targetSkill: 'Hòa hợp chủ ngữ – động từ',
    prompt: 'A thorough review of the quarterly payroll records, together with all contractor receipts, ______ scheduled to begin on Monday morning.',
    options: ['is', 'are', 'were', 'have been'],
    correctIndex: 0,
    explanation:
      'Cụm chen giữa đi với "together with", "as well as", "along with" KHÔNG làm thay đổi số của chủ ngữ chính. Danh từ hạt nhân là số ít ("A thorough review") nên động từ phải là "is".',
    relatedWordIds: ['v_audit'],
  },
  {
    id: 'q2_r6_1',
    section: 'reading',
    part: 6,
    targetSkill: 'Thì động từ',
    passageTitle: 'Press Release — Regional Expansion',
    passageMeta: 'For Immediate Release · Vantage MedTech · October 8',
    passage:
      'Vantage MedTech announced this morning that it has secured a lucrative supply contract with twelve clinics across western Canada. Over the past eighteen months, the company ______ its clinical support team to prepare for increased cross-border demand. [ ______ ]. Full onboarding is projected to conclude by the end of Q1.',
    prompt: 'Choose the best verb phrase to complete the second sentence.',
    options: ['expands', 'expanded', 'has expanded', 'will expand'],
    correctIndex: 2,
    explanation:
      'Dấu hiệu thời gian "Over the past eighteen months" (trong suốt 18 tháng qua kéo dài đến hiện tại) bắt buộc chia thì hiện tại hoàn thành: "has expanded".',
    relatedWordIds: ['v_lucrative'],
  },
  {
    id: 'q2_r6_2',
    section: 'reading',
    part: 6,
    targetSkill: 'Tính mạch lạc đoạn văn',
    passageTitle: 'Press Release — Regional Expansion',
    passageMeta: 'For Immediate Release · Vantage MedTech · October 8',
    passage:
      'Vantage MedTech announced this morning that it has secured a lucrative supply contract with twelve clinics across western Canada. Over the past eighteen months, the company has expanded its clinical support team to prepare for increased cross-border demand. [ ______ ]. Full onboarding is projected to conclude by the end of Q1.',
    prompt: 'Which sentence best fills the blank?',
    options: [
      'A new bilingual training center in Vancouver will coordinate staff orientation for each partner clinic.',
      'Previous annual reports are archived inside the corporate library.',
      'Clinic parking passes are reimbursed only on weekends.',
      'The agreement was rescinded prior to the press briefing.',
    ],
    correctIndex: 0,
    explanation:
      'Câu nhắc đến trung tâm đào tạo song ngữ phụ trách "staff orientation" (hội nhập nhân sự) kết nối trực tiếp ý mở rộng đội hỗ trợ ở câu trước với ý "Full onboarding" ở câu kết.',
    relatedWordIds: ['v_implement'],
  },
  {
    id: 'q2_r7_1',
    section: 'reading',
    part: 7,
    targetSkill: 'Đối chiếu số liệu',
    passageTitle: 'Minutes Excerpt — Board Strategy Review',
    passageMeta: 'Date: November 4 · Chair: H. Watanabe · Status: Approved',
    passage:
      'Item 3 — Equipment Upgrade: Ms. Patel presented findings showing that three delivery vans in the northern fleet have depreciated faster than projected, elevating maintenance costs by 18%. Rather than replacing all three immediately, the committee reached a consensus to lease two hybrid vans in January and allocate remaining contingency funds to extend the life of the third vehicle until fiscal year-end.',
    prompt: 'How many vehicles will the company acquire in January?',
    options: ['None', 'One', 'Two', 'Three'],
    correctIndex: 2,
    explanation:
      'Biên bản nêu rõ: "Rather than replacing all three immediately, the committee reached a consensus to lease two hybrid vans in January." Công ty chỉ thuê 2 xe mới trong tháng 1.',
    relatedWordIds: ['v_depreciate', 'v_consensus', 'v_allocate', 'v_contingency'],
  },
  {
    id: 'q2_r7_2',
    section: 'reading',
    part: 7,
    targetSkill: 'Nghĩa từ theo ngữ cảnh',
    passageTitle: 'Minutes Excerpt — Board Strategy Review',
    passageMeta: 'Date: November 4 · Chair: H. Watanabe · Status: Approved',
    passage:
      'Item 3 — Equipment Upgrade: Ms. Patel presented findings showing that three delivery vans in the northern fleet have depreciated faster than projected, elevating maintenance costs by 18%. Rather than replacing all three immediately, the committee reached a consensus to lease two hybrid vans in January and allocate remaining contingency funds to extend the life of the third vehicle until fiscal year-end.',
    prompt: 'In this context, the phrase "extend the life of" is closest in meaning to:',
    options: [
      'keep in serviceable operation longer',
      'increase the resale price of',
      'delegate repairs for',
      'terminate the insurance on',
    ],
    correctIndex: 0,
    explanation:
      'Dùng quỹ dự phòng bảo trì để "extend the life of the third vehicle" nghĩa là duy trì chiếc xe hoạt động ổn định thêm một thời gian trước khi thay mới.',
    relatedWordIds: ['v_delegate'],
  },

  // SET 3 — Listening Comprehension Sprint (8 questions)
  {
    id: 'q3_l2_1',
    section: 'listening',
    part: 2,
    targetSkill: 'Câu hỏi Who / Trách nhiệm',
    audioScript:
      'Question: Who is responsible for updating the client onboarding checklist? ' +
      'A. Probably sometime next Wednesday afternoon. ' +
      'B. Martin delegated that task to the new coordinator. ' +
      'C. Yes, the checklist is attached to the agenda.',
    prompt: 'Choose the most natural response to the question.',
    options: [
      'Probably sometime next Wednesday afternoon.',
      'Martin delegated that task to the new coordinator.',
      'Yes, the checklist is attached to the agenda.',
      'In the third-floor copy room.',
    ],
    correctIndex: 1,
    explanation:
      'Câu hỏi "Who" cần xác định người phụ trách. Phương án B trả lời gián tiếp thông qua động từ "delegated" để chỉ rõ người nhận việc là điều phối viên mới ("the new coordinator").',
    relatedWordIds: ['v_delegate'],
  },
  {
    id: 'q3_l2_2',
    section: 'listening',
    part: 2,
    targetSkill: 'Câu hỏi lựa chọn (Or)',
    audioScript:
      'Question: Should we ratify the software contract today or wait for the Q4 audit report? ' +
      'A. Let’s hold off until we see the final numbers. ' +
      'B. Yes, I use that software every morning. ' +
      'C. Our auditor lives near the station.',
    prompt: 'Select the best answer to the alternative choice question.',
    options: [
      'Let’s hold off until we see the final numbers.',
      'Yes, I use that software every morning.',
      'Our auditor lives near the station.',
      'On the second Tuesday of each month.',
    ],
    correctIndex: 0,
    explanation:
      'Câu hỏi lựa chọn ("or") không trả lời bằng "Yes/No". Phương án A ("Let’s hold off until...") chọn rõ phương án thứ hai: tạm hoãn đến khi có số liệu kiểm toán cuối cùng.',
    relatedWordIds: ['v_ratify', 'v_audit'],
  },
  {
    id: 'q3_l2_3',
    section: 'listening',
    part: 2,
    targetSkill: 'Câu hỏi đuôi (Tag Question)',
    audioScript:
      'Question: The marketing director endorsed the regional campaign, didn’t she? ' +
      'A. She asked us to revise the pricing slide first. ' +
      'B. No, the campaign starts in Toronto. ' +
      'C. It is on the top shelf in the studio.',
    prompt: 'Select the most accurate response.',
    options: [
      'She asked us to revise the pricing slide first.',
      'No, the campaign starts in Toronto.',
      'It is on the top shelf in the studio.',
      'At approximately 3:30 p.m.',
    ],
    correctIndex: 0,
    explanation:
      'Phương án A ngụ ý rằng giám đốc CHƯA chính thức duyệt chiến dịch vì vẫn yêu cầu chỉnh sửa trang báo giá trước — dạng phản hồi gián tiếp rất đặc trưng ở band 850.',
    relatedWordIds: ['v_endorse'],
  },
  {
    id: 'q3_l3_1',
    section: 'listening',
    part: 3,
    targetSkill: 'Vấn đề & Hướng giải quyết',
    audioScript:
      'Man: Good morning, I’m calling about our keynote dinner reservation for 80 guests this Friday. ' +
      'Woman: Yes, Mr. Kwon. I have your contract here—though I should mention the main banquet hall’s air-conditioning unit is undergoing emergency repair. ' +
      'Man: Oh, that’s concerning. Is there an alternative space? ' +
      'Woman: We can move you to the glass atrium adjacent to the terrace at no extra charge. It comfortably seats 95 people.',
    prompt: 'What advantage does the replacement room offer?',
    options: [
      'It is located closer to the airport shuttle',
      'It holds more guests at the same price',
      'It includes complimentary audiovisual technicians',
      'It is reserved exclusively for board members',
    ],
    correctIndex: 1,
    explanation:
      'Phòng kính thay thế chứa được 95 khách (thay vì 80) và không tính thêm phụ phí ("at no extra charge"), tức là sức chứa lớn hơn với cùng mức giá.',
    relatedWordIds: ['v_adjacent'],
  },
  {
    id: 'q3_l3_2',
    section: 'listening',
    part: 3,
    targetSkill: 'Ý định người nói',
    audioScript:
      'Woman: Have you seen the latest commuter survey? Wait times at the North Gate security desk have doubled since the lobby renovation started. ' +
      'Man: I noticed that myself. Opening the side turnstile for employees with digital badges should help alleviate the bottleneck. ' +
      'Woman: Great point—I will email Facilities this afternoon to see if that’s feasible.',
    prompt: 'What does the woman plan to do this afternoon?',
    options: [
      'Pause the lobby renovation indefinitely',
      'Distribute new printed identification cards',
      'Ask Facilities whether a proposed solution is practical',
      'Cancel the commuter survey distribution',
    ],
    correctIndex: 2,
    explanation:
      'Cô ấy nói sẽ gửi email cho bộ phận Cơ sở vật chất "to see if that’s feasible", paraphrase trực tiếp thành hỏi xem giải pháp đề xuất có khả thi hay không.',
    relatedWordIds: ['v_alleviate', 'v_feasible'],
  },
  {
    id: 'q3_l4_1',
    section: 'listening',
    part: 4,
    targetSkill: 'Thông tin chính',
    audioScript:
      'Attention, passengers on Regional Express 408. Because of severe track maintenance outside Harbor Station, our departure has been delayed by approximately forty minutes. To compensate travelers holding flexible tickets, we will reimburse the cost of refreshments purchased at the station café. Please retain your original printed receipts and present them at the customer desk near Gate 4.',
    prompt: 'What should eligible passengers keep in order to receive compensation?',
    options: [
      'Their luggage claim tags',
      'Original receipts for refreshments',
      'Copies of the maintenance timetable',
      'A signed voucher from the train conductor',
    ],
    correctIndex: 1,
    explanation:
      'Thông báo nhắc rõ hành khách phải giữ lại hóa đơn in bản gốc ("retain your original printed receipts") khi mua đồ giải khát để nhận hoàn tiền tại quầy gần Cổng 4.',
    relatedWordIds: ['v_reimburse'],
  },
  {
    id: 'q3_l4_2',
    section: 'listening',
    part: 4,
    targetSkill: 'Xác định đối tượng nghe',
    audioScript:
      'Welcome back from the break, everyone. In this next segment, we will walk through how to reconcile petty cash logs and flag duplicate vendor invoices inside the new ledger software. Please open the sample dataset labeled October Operations before we begin the hands-on exercise.',
    prompt: 'Who is the most likely audience for this talk?',
    options: [
      'Commercial real estate brokers',
      'Accounting or bookkeeping staff',
      'Warehouse delivery drivers',
      'Retail store shoppers',
    ],
    correctIndex: 1,
    explanation:
      'Các cụm từ chuyên môn như đối soát quỹ tiền mặt lẻ ("reconcile petty cash logs"), phát hiện hóa đơn trùng và phần mềm sổ cái cho thấy người nghe là nhân viên kế toán.',
    relatedWordIds: ['v_reconcile', 'v_audit'],
  },
  {
    id: 'q3_l4_3',
    section: 'listening',
    part: 4,
    targetSkill: 'Hành động được yêu cầu',
    audioScript:
      'Hi Sam, this is Nadia from Legal. I just reviewed the revised partnership addendum and noticed we need to indemnify both regional distributors against transit damage before finalizing the document. Could you update section 8 and send the draft back to me before 4:00 p.m. so we can forward it to the client?',
    prompt: 'What does Nadia ask Sam to do?',
    options: [
      'Call both distributors to cancel tomorrow’s delivery',
      'Revise a specific contract section before late afternoon',
      'Attend a client briefing at 4:00 p.m.',
      'Archive the previous partnership draft',
    ],
    correctIndex: 1,
    explanation:
      'Nadia yêu cầu: "Could you update section 8 and send the draft back to me before 4:00 p.m." — khớp trực tiếp với đáp án B.',
    relatedWordIds: ['v_indemnify', 'v_amend'],
  },
];

const ADVANCED_TEST_SETS: DailyTestSet[] = [
  {
    id: 'daily_balanced_01',
    title: 'Bứt phá 750 → 850 · Bộ 1',
    subtitle: 'Bài luyện cân bằng Parts 2–7 hướng tới độ chính xác và tốc độ band 850.',
    level: '750-850',
    estimatedMinutes: 14,
    questionIds: [
      'q1_l2_1',
      'q1_l2_2',
      'q1_l3_1',
      'q1_l3_2',
      'q1_l4_1',
      'q1_r5_1',
      'q1_r5_2',
      'q1_r5_3',
      'q1_r5_4',
      'q1_r6_1',
      'q1_r7_1',
      'q1_r7_2',
    ],
  },
  {
    id: 'reading_precision_02',
    title: 'Tăng tốc Đọc & Ngữ pháp · Bộ 2',
    subtitle: 'Bẫy ngữ pháp Part 5, liên kết đoạn Part 6 và suy luận đọc hiểu Part 7.',
    level: '750-850',
    estimatedMinutes: 12,
    questionIds: [
      'q2_r5_1',
      'q2_r5_2',
      'q2_r5_3',
      'q2_r5_4',
      'q2_r5_5',
      'q2_r5_6',
      'q2_r6_1',
      'q2_r6_2',
      'q2_r7_1',
      'q2_r7_2',
    ],
  },
  {
    id: 'listening_focus_03',
    title: 'Luyện nghe chuyên sâu · Bộ 3',
    subtitle: 'Luyện phản xạ nghe Parts 2–4 kèm transcript và bẫy paraphrase.',
    level: '750-850',
    estimatedMinutes: 10,
    questionIds: [
      'q3_l2_1',
      'q3_l2_2',
      'q3_l2_3',
      'q3_l3_1',
      'q3_l3_2',
      'q3_l4_1',
      'q3_l4_2',
      'q3_l4_3',
    ],
  },
];

export const TOEIC_QUESTIONS: ToeicQuestion[] = [
  ...FOUNDATION_AND_INTERMEDIATE_QUESTIONS,
  ...ADVANCED_TOEIC_QUESTIONS.map((q) => ({ ...q, level: '750-850' as const })),
];

export const DAILY_TEST_SETS: DailyTestSet[] = [
  ...FOUNDATION_AND_INTERMEDIATE_SETS,
  ...ADVANCED_TEST_SETS,
];

export const QUESTION_BY_ID = new Map<string, ToeicQuestion>(
  TOEIC_QUESTIONS.map((q) => [q.id, q]),
);

export function getQuestionsForSet(testSet: DailyTestSet): ToeicQuestion[] {
  return testSet.questionIds
    .map((id) => QUESTION_BY_ID.get(id))
    .filter((q): q is ToeicQuestion => Boolean(q));
}
