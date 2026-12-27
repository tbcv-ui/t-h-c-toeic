import type { DailyTestSet, ToeicQuestion } from '../types';

export const FOUNDATION_AND_INTERMEDIATE_QUESTIONS: ToeicQuestion[] = [
  // STAGE 1 (550 -> 650) — SET F1: Khởi động 550 → 650 (10 câu: 4 Nghe, 6 Đọc)
  {
    id: 'f1_l2_1',
    section: 'listening',
    part: 2,
    level: '550-650',
    targetSkill: 'Câu hỏi When (Thời gian)',
    audioScript:
      'Question: When is the final budget report due? ' +
      'A. By five o’clock this Friday. ' +
      'B. In the third-floor meeting room. ' +
      'C. Mr. Park wrote the summary.',
    prompt: 'Listen to the question and choose the best response.',
    options: [
      'By five o’clock this Friday.',
      'In the third-floor meeting room.',
      'Mr. Park wrote the summary.',
      'Yes, it is a very long report.',
    ],
    correctIndex: 0,
    explanation:
      'Câu hỏi bắt đầu bằng "When" hỏi về thời gian nên đáp án đúng phải chứa mốc thời gian ("By five o’clock this Friday"). Phương án B trả lời "Where", phương án C trả lời "Who".',
    relatedWordIds: ['v_budget', 'v_deadline'],
  },
  {
    id: 'f1_l2_2',
    section: 'listening',
    part: 2,
    level: '550-650',
    targetSkill: 'Câu hỏi Where (Địa điểm)',
    audioScript:
      'Question: Where should I leave these signed contracts? ' +
      'A. Tomorrow morning at nine. ' +
      'B. On Ms. Tanaka’s desk. ' +
      'C. Because the printer broke.',
    prompt: 'Listen to the question and select the most suitable answer.',
    options: [
      'Tomorrow morning at nine.',
      'On Ms. Tanaka’s desk.',
      'Because the printer broke.',
      'No, I have not signed it.',
    ],
    correctIndex: 1,
    explanation:
      'Với câu hỏi "Where" (ở đâu), hãy tìm nhanh cụm giới từ chỉ nơi chốn: "On Ms. Tanaka’s desk" (trên bàn cô Tanaka).',
    relatedWordIds: ['v_signature', 'v_agreement'],
  },
  {
    id: 'f1_l3_1',
    section: 'listening',
    part: 3,
    level: '550-650',
    targetSkill: 'Nghe thông tin cụ thể',
    audioScript:
      'Woman: Hi Ben, did you confirm our delivery date with Green Office Supplies? ' +
      'Man: Yes, I called them this morning. The new chairs will arrive on Thursday afternoon instead of Wednesday. ' +
      'Woman: Thanks for letting me know. I will update the office schedule.',
    prompt: 'When will the new chairs arrive?',
    options: [
      'Tuesday morning',
      'Wednesday afternoon',
      'Thursday afternoon',
      'Friday evening',
    ],
    correctIndex: 2,
    explanation:
      'Người đàn ông nói rõ: "The new chairs will arrive on Thursday afternoon instead of Wednesday" (giao chiều thứ Năm thay vì thứ Tư). Ở mức 550–650, chú ý cụm "instead of" để không chọn nhầm ngày cũ.',
    relatedWordIds: ['v_confirm', 'v_delivery', 'v_schedule'],
  },
  {
    id: 'f1_l4_1',
    section: 'listening',
    part: 4,
    level: '550-650',
    targetSkill: 'Mục đích thông báo ngắn',
    audioScript:
      'Good afternoon, everyone. This is a quick reminder that the main parking garage will be closed this Saturday for routine maintenance. Please park your cars in the East Lot across the street if you come into the office this weekend. Thank you for your cooperation.',
    prompt: 'Why will the main parking garage be closed on Saturday?',
    options: [
      'A company picnic is being held there',
      'It is undergoing routine maintenance',
      'Parking fees are changing next week',
      'The building is moving to a new street',
    ],
    correctIndex: 1,
    explanation:
      'Người nói giải thích lý do ngay ở câu đầu: "...will be closed this Saturday for routine maintenance." Khớp trực tiếp với đáp án B.',
    relatedWordIds: ['v_maintenance'],
  },
  {
    id: 'f1_r5_1',
    section: 'reading',
    part: 5,
    level: '550-650',
    targetSkill: 'Từ loại (Danh từ sau tính từ sở hữu)',
    prompt: 'All purchase orders over $500 require the department manager’s ______ before being processed.',
    options: ['sign', 'signed', 'signature', 'signing'],
    correctIndex: 2,
    explanation:
      'Sau sở hữu cách ("the department manager’s") luôn cần một danh từ. "Signature" (chữ ký) là danh từ chính xác.',
    relatedWordIds: ['v_signature'],
  },
  {
    id: 'f1_r5_2',
    section: 'reading',
    part: 5,
    level: '550-650',
    targetSkill: 'Thì quá khứ đơn',
    prompt: 'Our sales team ______ a new two-year agreement with a client in Seoul last week.',
    options: ['signs', 'signed', 'will sign', 'is signing'],
    correctIndex: 1,
    explanation:
      'Dấu hiệu thời gian "last week" (tuần trước) chỉ hành động đã kết thúc trong quá khứ nên chọn động từ ở thì quá khứ đơn: "signed".',
    relatedWordIds: ['v_agreement', 'v_client'],
  },
  {
    id: 'f1_r5_3',
    section: 'reading',
    part: 5,
    level: '550-650',
    targetSkill: 'Giới từ chỉ thời gian',
    prompt: 'Please send your completed feedback form to Human Resources ______ Friday at 5:00 p.m.',
    options: ['by', 'at', 'of', 'with'],
    correctIndex: 0,
    explanation:
      'Trước một hạn chót ("Friday at 5:00 p.m."), dùng giới từ "by" (trước hoặc muộn nhất là vào). "At" chỉ dùng trực tiếp trước giờ cụ thể.',
    relatedWordIds: ['v_feedback', 'v_deadline'],
  },
  {
    id: 'f1_r5_4',
    section: 'reading',
    part: 5,
    level: '550-650',
    targetSkill: 'Từ vựng cơ bản',
    prompt: 'Customers who return unopened items within 30 days are eligible for a full ______.',
    options: ['invoice', 'refund', 'schedule', 'deadline'],
    correctIndex: 1,
    explanation:
      'Ngữ cảnh trả lại hàng chưa mở hộp trong vòng 30 ngày đi với cụm cố định "a full refund" (hoàn tiền toàn bộ).',
    relatedWordIds: ['v_refund'],
  },
  {
    id: 'f1_r6_1',
    section: 'reading',
    part: 6,
    level: '550-650',
    targetSkill: 'Chọn từ nối cơ bản',
    passageTitle: 'Email Notice — Invoice Reminder',
    passageMeta: 'To: Accounting Department · Subject: Order #2041 Payment',
    passage:
      'Hello,\n\nWe sent the invoice for Order #2041 on May 3. The payment deadline is May 17. Please contact our billing team ______ you have any questions about the total amount listed on the bill.\n\nThank you,\nRiverdale Print Shop',
    prompt: 'Choose the best word to fill in the blank.',
    options: ['if', 'because', 'during', 'despite'],
    correctIndex: 0,
    explanation:
      'Cần liên từ điều kiện nối hai mệnh đề: "Please contact our billing team if you have any questions" (Vui lòng liên hệ nếu bạn có bất kỳ câu hỏi nào).',
    relatedWordIds: ['v_invoice', 'v_deadline'],
  },
  {
    id: 'f1_r7_1',
    section: 'reading',
    part: 7,
    level: '550-650',
    targetSkill: 'Tìm thông tin trực tiếp',
    passageTitle: 'Notice — Cafeteria Hours Update',
    passageMeta: 'Posted by: Building Management · Effective June 1',
    passage:
      'Starting June 1, the second-floor cafeteria will open at 7:30 a.m. instead of 8:00 a.m. so employees can buy breakfast before morning meetings. Lunch will still be served from 11:30 a.m. to 2:00 p.m., Monday through Friday. Thank you for your feedback on our recent survey.',
    prompt: 'What time will the cafeteria open starting June 1?',
    options: ['7:00 a.m.', '7:30 a.m.', '8:00 a.m.', '11:30 a.m.'],
    correctIndex: 1,
    explanation:
      'Thông báo ghi trực tiếp: "will open at 7:30 a.m. instead of 8:00 a.m." — đáp án đúng là B.',
    relatedWordIds: ['v_feedback'],
  },

  // STAGE 1 (550 -> 650) — SET F2: Nền tảng Ngữ pháp & Đọc (8 câu)
  {
    id: 'f2_r5_1',
    section: 'reading',
    part: 5,
    level: '550-650',
    targetSkill: 'Trạng từ bổ nghĩa động từ',
    prompt: 'The technicians checked the meeting-room projector ______ before the client presentation began.',
    options: ['care', 'careful', 'carefully', 'carefulness'],
    correctIndex: 2,
    explanation:
      'Cần một trạng từ ("carefully") để bổ nghĩa cho động từ "checked" (kiểm tra như thế nào? một cách cẩn thận).',
    relatedWordIds: ['v_client'],
  },
  {
    id: 'f2_r5_2',
    section: 'reading',
    part: 5,
    level: '550-650',
    targetSkill: 'Tính từ sở hữu',
    prompt: 'Ms. Rivera asked ______ assistant to reserve a hotel room near the train station.',
    options: ['she', 'her', 'hers', 'herself'],
    correctIndex: 1,
    explanation:
      'Trước danh từ "assistant" cần một tính từ sở hữu: "her assistant" (trợ lý của cô ấy).',
    relatedWordIds: ['v_confirm'],
  },
  {
    id: 'f2_r5_3',
    section: 'reading',
    part: 5,
    level: '550-650',
    targetSkill: 'Thì tương lai đơn',
    prompt: 'The finance office ______ the final travel budget early next month.',
    options: ['approves', 'approved', 'will approve', 'has approved'],
    correctIndex: 2,
    explanation:
      'Cụm thời gian "early next month" (đầu tháng tới) chỉ tương lai nên chọn thì tương lai đơn: "will approve".',
    relatedWordIds: ['v_budget'],
  },
  {
    id: 'f2_r5_4',
    section: 'reading',
    part: 5,
    level: '550-650',
    targetSkill: 'Cụm từ cố định (Schedule)',
    prompt: 'Thanks to extra weekend shifts, the warehouse team finished packing two days ______ of schedule.',
    options: ['ahead', 'before', 'front', 'early'],
    correctIndex: 0,
    explanation:
      'Ghi nhớ cụm giới từ cố định trong TOEIC: "ahead of schedule" (sớm hơn tiến độ).',
    relatedWordIds: ['v_schedule'],
  },
  {
    id: 'f2_r5_5',
    section: 'reading',
    part: 5,
    level: '550-650',
    targetSkill: 'Tính từ trước danh từ',
    prompt: 'Please keep all receipts for your ______ travel expenses so accounting can pay you back.',
    options: ['busily', 'business', 'busy', 'businesses'],
    correctIndex: 1,
    explanation:
      'Cụm danh từ ghép quen thuộc: "business travel expenses" (chi phí công tác).',
    relatedWordIds: ['v_expense'],
  },
  {
    id: 'f2_r5_6',
    section: 'reading',
    part: 5,
    level: '550-650',
    targetSkill: 'Động từ sau "to"',
    prompt: 'Members who want to ______ their annual gym pass should visit the front desk before May 31.',
    options: ['renew', 'renews', 'renewed', 'renewal'],
    correctIndex: 0,
    explanation:
      'Sau "want to" luôn là động từ nguyên mẫu không chia: "renew".',
    relatedWordIds: ['v_renew'],
  },
  {
    id: 'f2_r6_1',
    section: 'reading',
    part: 6,
    level: '550-650',
    targetSkill: 'Chọn từ loại trong ngữ cảnh',
    passageTitle: 'Memo — Free Express Delivery',
    passageMeta: 'To: All Online Customers · From: Oakwood Furniture',
    passage:
      'Good news! Starting this Monday, Oakwood Furniture is offering free express ______ on all orders over $200. Items are usually delivered within two business days. Please double-check your street address before submitting your order.',
    prompt: 'Choose the best word to complete the sentence.',
    options: ['deliver', 'delivery', 'delivered', 'delivering'],
    correctIndex: 1,
    explanation:
      'Sau tính từ "express" cần một danh từ: "express delivery" (giao hàng nhanh).',
    relatedWordIds: ['v_delivery'],
  },
  {
    id: 'f2_r7_1',
    section: 'reading',
    part: 7,
    level: '550-650',
    targetSkill: 'Đọc thông tin email ngắn',
    passageTitle: 'Email — Meeting Room Change',
    passageMeta: 'From: david.kim@apex-office.example · Subject: Thursday Marketing Meeting',
    passage:
      'Hi Team,\n\nBecause the air conditioner in Room 204 is being repaired, our Thursday marketing meeting will move to Room 310. The start time remains 10:00 a.m. Please bring printed copies of your Q2 proposal.\n\nBest,\nDavid',
    prompt: 'Why was the meeting moved to a different room?',
    options: [
      'Room 204 is too small for the team',
      'Room 204’s air conditioner needs repair',
      'Another group booked Room 204 earlier',
      'The meeting time changed to the afternoon',
    ],
    correctIndex: 1,
    explanation:
      'Email ghi rõ lý do ngay sau "Because": điều hòa ở phòng 204 đang được sửa chữa ("is being repaired").',
    relatedWordIds: ['v_proposal'],
  },

  // STAGE 1 (550 -> 650) — SET F3: Nghe phản xạ cơ bản (6 câu)
  {
    id: 'f3_l2_1',
    section: 'listening',
    part: 2,
    level: '550-650',
    targetSkill: 'Câu hỏi Who (Ai)',
    audioScript:
      'Question: Who will give the welcome speech at the workshop? ' +
      'A. At the City Convention Center. ' +
      'B. Our regional director, Ms. Gomez. ' +
      'C. About forty guests are coming.',
    prompt: 'Choose the best answer to the Who question.',
    options: [
      'At the City Convention Center.',
      'Our regional director, Ms. Gomez.',
      'About forty guests are coming.',
      'Yes, the speech was great.',
    ],
    correctIndex: 1,
    explanation:
      'Câu hỏi "Who" cần tên người hoặc chức danh: "Our regional director, Ms. Gomez."',
    relatedWordIds: ['v_client'],
  },
  {
    id: 'f3_l2_2',
    section: 'listening',
    part: 2,
    level: '550-650',
    targetSkill: 'Câu hỏi How much (Chi phí)',
    audioScript:
      'Question: How much does express delivery cost? ' +
      'A. Two business days. ' +
      'B. Fifteen dollars per box. ' +
      'C. Yes, we ship overseas.',
    prompt: 'Listen and select the correct response.',
    options: [
      'Two business days.',
      'Fifteen dollars per box.',
      'Yes, we ship overseas.',
      'Next Tuesday afternoon.',
    ],
    correctIndex: 1,
    explanation:
      '"How much" hỏi về giá tiền nên đáp án là "Fifteen dollars per box" (15 đô la mỗi hộp). Phương án A trả lời "How long".',
    relatedWordIds: ['v_delivery'],
  },
  {
    id: 'f3_l2_3',
    section: 'listening',
    part: 2,
    level: '550-650',
    targetSkill: 'Câu hỏi Yes/No trực tiếp',
    audioScript:
      'Question: Did you receive the invoice I emailed yesterday? ' +
      'A. Yes, I forwarded it to Accounting this morning. ' +
      'B. No, my desk is next to the window. ' +
      'C. Tomorrow at 2:00 p.m.',
    prompt: 'Choose the most appropriate answer.',
    options: [
      'Yes, I forwarded it to Accounting this morning.',
      'No, my desk is next to the window.',
      'Tomorrow at 2:00 p.m.',
      'It is a three-page brochure.',
    ],
    correctIndex: 0,
    explanation:
      'Câu hỏi xác nhận "Did you receive...?" ở mức cơ bản trả lời trực tiếp bằng "Yes, I forwarded it to Accounting this morning."',
    relatedWordIds: ['v_invoice'],
  },
  {
    id: 'f3_l3_1',
    section: 'listening',
    part: 3,
    level: '550-650',
    targetSkill: 'Yêu cầu của khách hàng',
    audioScript:
      'Man: Hello, I bought a desk lamp from your website last week, but the power cord is damaged. ' +
      'Woman: I’m very sorry about that. Would you like a replacement lamp or a full refund? ' +
      'Man: I’d prefer a refund, please. I already bought another lamp locally.',
    prompt: 'What does the man ask for?',
    options: [
      'A repair guide',
      'A full refund',
      'A free power adapter',
      'A store discount coupon',
    ],
    correctIndex: 1,
    explanation:
      'Người đàn ông chọn rõ: "I’d prefer a refund, please" (Tôi muốn được hoàn tiền).',
    relatedWordIds: ['v_refund'],
  },
  {
    id: 'f3_l3_2',
    section: 'listening',
    part: 3,
    level: '550-650',
    targetSkill: 'Địa điểm hội thoại',
    audioScript:
      'Woman: Excuse me, is this train going to Airport Terminal 2? ' +
      'Man: Yes, it stops at Terminal 1 first, and then Terminal 2 about five minutes later. ' +
      'Woman: Great, thanks! I’ll get off at the second stop.',
    prompt: 'Where is the woman going?',
    options: [
      'Central Bus Station',
      'Airport Terminal 1',
      'Airport Terminal 2',
      'Harbor Ferry Terminal',
    ],
    correctIndex: 2,
    explanation:
      'Người đàn ông nói tàu dừng ở Terminal 1 trước rồi mới đến Terminal 2, và cô ấy nói "I’ll get off at the second stop" (xuống ở trạm thứ hai = Terminal 2).',
    relatedWordIds: ['v_schedule'],
  },
  {
    id: 'f3_l4_1',
    section: 'listening',
    part: 4,
    level: '550-650',
    targetSkill: 'Tin nhắn thoại công việc',
    audioScript:
      'Hi Laura, this is Ken from Sunrise Catering. I’m calling to confirm your lunch order for 25 people next Tuesday. Please call me back before noon tomorrow to let me know if you want to add any vegetarian sandwiches to the menu. Thank you!',
    prompt: 'Why is Ken calling Laura?',
    options: [
      'To cancel a delivery truck',
      'To confirm a catering order',
      'To apply for a job opening',
      'To request a meal refund',
    ],
    correctIndex: 1,
    explanation:
      'Ken nêu mục đích ngay câu mở đầu: "I’m calling to confirm your lunch order for 25 people next Tuesday."',
    relatedWordIds: ['v_confirm'],
  },

  // STAGE 2 (650 -> 750) — SET M1: Tăng tốc 650 → 750 (10 câu: 4 Nghe, 6 Đọc)
  {
    id: 'm1_l2_1',
    section: 'listening',
    part: 2,
    level: '650-750',
    targetSkill: 'Lời đề nghị (Why don’t we)',
    audioScript:
      'Question: Why don’t we extend the submission deadline by two days? ' +
      'A. That would give everyone more time to proofread. ' +
      'B. No, the office is closed on Sundays. ' +
      'C. About twenty proposals so far.',
    prompt: 'Listen to the suggestion and pick the best response.',
    options: [
      'That would give everyone more time to proofread.',
      'No, the office is closed on Sundays.',
      'About twenty proposals so far.',
      'It arrived yesterday afternoon.',
    ],
    correctIndex: 0,
    explanation:
      '"Why don’t we...?" là lời đề xuất chứ không phải hỏi lý do. Đáp án A tán thành một cách tự nhiên: "Điều đó sẽ giúp mọi người có thêm thời gian rà lỗi."',
    relatedWordIds: ['v_deadline', 'v_proposal'],
  },
  {
    id: 'm1_l2_2',
    section: 'listening',
    part: 2,
    level: '650-750',
    targetSkill: 'Câu hỏi gián tiếp mức vừa',
    audioScript:
      'Question: Has the vendor renewed the maintenance contract yet? ' +
      'A. The technician is coming every month. ' +
      'B. They asked to review the revised fee first. ' +
      'C. Yes, the lobby looks very clean.',
    prompt: 'Select the most natural response.',
    options: [
      'The technician is coming every month.',
      'They asked to review the revised fee first.',
      'Yes, the lobby looks very clean.',
      'Near the main reception desk.',
    ],
    correctIndex: 1,
    explanation:
      'Mức 650–750 bắt đầu xuất hiện câu trả lời gián tiếp rõ nghĩa: nói đối tác "muốn xem lại mức phí mới trước" ngụ ý là họ chưa gia hạn xong.',
    relatedWordIds: ['v_renew', 'v_maintenance'],
  },
  {
    id: 'm1_l3_1',
    section: 'listening',
    part: 3,
    level: '650-750',
    targetSkill: 'Paraphrase hành động tiếp theo',
    audioScript:
      'Man: Our customer survey shows people love our coffee, but wait times during the morning rush are too long. ' +
      'Woman: We should definitely expand the counter area and hire another barista. ' +
      'Man: Agreed. Let’s put together a short proposal for the store manager before Friday.',
    prompt: 'What do the speakers plan to submit to the store manager?',
    options: [
      'A refund request from a customer',
      'A recommendation for improving service speed',
      'A schedule of holiday store hours',
      'A bill for new espresso machines',
    ],
    correctIndex: 1,
    explanation:
      'Hai người đồng ý lập "a short proposal" để mở rộng quầy và tuyển thêm nhân viên nhằm giảm thời gian chờ — paraphrase thành "A recommendation for improving service speed".',
    relatedWordIds: ['v_expand', 'v_proposal'],
  },
  {
    id: 'm1_l4_1',
    section: 'listening',
    part: 4,
    level: '650-750',
    targetSkill: 'Thay đổi trong lịch trình',
    audioScript:
      'Attention, conference attendees. Please note that the afternoon session on digital marketing has been moved from Hall A to Room 3B to accommodate a larger audience. In addition, the workshop will now end at 4:30 instead of 4:00 so participants have extra time to ask questions.',
    prompt: 'Why was the afternoon session relocated?',
    options: [
      'Hall A is currently being painted',
      'More people are attending than expected',
      'The speaker requested a smaller room',
      'Lunch is being served in Room 3B',
    ],
    correctIndex: 1,
    explanation:
      'Cụm "to accommodate a larger audience" nghĩa là để đủ chỗ cho lượng người tham dự đông hơn — khớp trực tiếp với đáp án B.',
    relatedWordIds: ['v_schedule'],
  },
  {
    id: 'm1_r5_1',
    section: 'reading',
    part: 5,
    level: '650-750',
    targetSkill: 'Câu bị động',
    prompt: 'All travel expense reports must ______ by the team supervisor before payments are issued.',
    options: ['approve', 'approved', 'be approved', 'approving'],
    correctIndex: 2,
    explanation:
      'Chủ ngữ "expense reports" không thể tự duyệt mà phải "được duyệt" (có dấu hiệu "by the team supervisor"). Sau động từ khuyết thiếu "must" dùng dạng bị động: "be approved".',
    relatedWordIds: ['v_expense'],
  },
  {
    id: 'm1_r5_2',
    section: 'reading',
    part: 5,
    level: '650-750',
    targetSkill: 'Liên từ vs. Giới từ (Although / Because of)',
    prompt: '______ the heavy rainstorm yesterday afternoon, all regional deliveries arrived on schedule.',
    options: ['Although', 'Because', 'Despite', 'Unless'],
    correctIndex: 2,
    explanation:
      'Sau chỗ trống là cụm danh từ ("the heavy rainstorm yesterday afternoon"), không có động từ chia thì nên loại "Although/Because/Unless". "Despite" (mặc dù) phù hợp cả ngữ pháp lẫn nghĩa tương phản.',
    relatedWordIds: ['v_delivery', 'v_schedule'],
  },
  {
    id: 'm1_r5_3',
    section: 'reading',
    part: 5,
    level: '650-750',
    targetSkill: 'Từ vựng (Comply with)',
    prompt: 'New warehouse staff are required to ______ with all safety rules during their first week.',
    options: ['comply', 'renew', 'expand', 'confirm'],
    correctIndex: 0,
    explanation:
      'Gặp giới từ "with" đi cùng "safety rules", đáp án chắc chắn là cụm động từ cố định "comply with" (tuân thủ).',
    relatedWordIds: ['v_comply'],
  },
  {
    id: 'm1_r5_4',
    section: 'reading',
    part: 5,
    level: '650-750',
    targetSkill: 'Thì hiện tại hoàn thành',
    prompt: 'Since opening its second branch in Da Nang, Metro Design ______ its annual revenue by 30 percent.',
    options: ['grows', 'grew', 'has grown', 'will grow'],
    correctIndex: 2,
    explanation:
      'Mệnh đề bắt đầu bằng "Since..." (kể từ khi...) là dấu hiệu kinh điển của thì hiện tại hoàn thành: "has grown".',
    relatedWordIds: ['v_expand'],
  },
  {
    id: 'm1_r6_1',
    section: 'reading',
    part: 6,
    level: '650-750',
    targetSkill: 'Liên kết ý trong đoạn văn',
    passageTitle: 'Memo — Annual Software Audit',
    passageMeta: 'To: Department Leads · From: IT Operations',
    passage:
      'Our team will conduct an internal audit of all licensed office software next week. Please list every paid program currently installed on your department’s laptops. [ ______ ]. Unused accounts will be canceled before the June renewal date to avoid unnecessary expenses.',
    prompt: 'Which sentence best fits the blank?',
    options: [
      'Please park near the west entrance during the audit.',
      'Send this list to the IT help desk no later than Wednesday.',
      'The new cafeteria menu will be posted on Monday.',
      'Travel receipts must include the client’s name.',
    ],
    correctIndex: 1,
    explanation:
      'Câu trước yêu cầu liệt kê phần mềm đang dùng ("Please list every paid program"), câu sau nói sẽ hủy tài khoản không dùng đến. Phương án B nối mạch tự nhiên bằng hướng dẫn gửi danh sách đó trước thứ Tư.',
    relatedWordIds: ['v_audit', 'v_expense', 'v_renew'],
  },
  {
    id: 'm1_r7_1',
    section: 'reading',
    part: 7,
    level: '650-750',
    targetSkill: 'Suy luận & Paraphrase cơ bản',
    passageTitle: 'Email — Contract Renewal Options',
    passageMeta: 'From: billing@northstar-cloud.example · Subject: Upcoming Annual Renewal',
    passage:
      'Dear Customer,\n\nYour annual Northstar Cloud agreement will expire on July 31. If you renew for two years instead of one before July 15, your monthly rate will be reduced by 12 percent. Clients who prefer not to renew should notify us in writing at least seven days before the expiration date to avoid an automatic charge.',
    prompt: 'What must customers do if they want to cancel their service?',
    options: [
      'Pay a 12 percent cancellation fee',
      'Send written notice at least one week before July 31',
      'Call customer support after the expiration date',
      'Sign a new two-year agreement before July 15',
    ],
    correctIndex: 1,
    explanation:
      '"notify us in writing at least seven days before the expiration date" (July 31) được paraphrase thành "Send written notice at least one week before July 31".',
    relatedWordIds: ['v_renew', 'v_agreement'],
  },

  // STAGE 2 (650 -> 750) — SET M2: Kỹ năng Đọc & Bẫy ngữ pháp (8 câu)
  {
    id: 'm2_r5_1',
    section: 'reading',
    part: 5,
    level: '650-750',
    targetSkill: 'Đại từ quan hệ',
    prompt: 'Applicants ______ have at least three years of accounting experience will be invited for an interview.',
    options: ['who', 'which', 'whose', 'whom'],
    correctIndex: 0,
    explanation:
      'Cần đại từ quan hệ làm chủ ngữ thay thế cho danh từ chỉ người ("Applicants") đứng trước động từ "have" → chọn "who".',
    relatedWordIds: ['v_audit'],
  },
  {
    id: 'm2_r5_2',
    section: 'reading',
    part: 5,
    level: '650-750',
    targetSkill: 'Phân từ mô tả vật / người',
    prompt: 'The marketing team received several ______ suggestions from attendees after the product launch.',
    options: ['encourage', 'encouraged', 'encouraging', 'encouragement'],
    correctIndex: 2,
    explanation:
      'Bổ nghĩa cho danh từ chỉ vật mang tính chất tích cực ("suggestions" — gợi ý đầy khích lệ/hữu ích), dùng tính từ đuôi "-ing": "encouraging".',
    relatedWordIds: ['v_feedback'],
  },
  {
    id: 'm2_r5_3',
    section: 'reading',
    part: 5,
    level: '650-750',
    targetSkill: 'Từ vựng (Mandatory)',
    prompt: 'Attendance at tomorrow’s fire safety training session is ______ for all full-time employees.',
    options: ['mandatory', 'tentative', 'adjacent', 'modest'],
    correctIndex: 0,
    explanation:
      'Trong thông báo an toàn lao động nội bộ, tham dự buổi tập huấn phòng cháy là "mandatory" (bắt buộc).',
    relatedWordIds: ['v_mandatory'],
  },
  {
    id: 'm2_r5_4',
    section: 'reading',
    part: 5,
    level: '650-750',
    targetSkill: 'Giới từ sau động từ (Reimburse)',
    prompt: 'The company will reimburse sales representatives ______ approved parking fees paid during client visits.',
    options: ['to', 'for', 'at', 'by'],
    correctIndex: 1,
    explanation:
      'Nhớ cấu trúc cố định: "reimburse [ai đó] FOR [khoản tiền chi trả]".',
    relatedWordIds: ['v_reimburse'],
  },
  {
    id: 'm2_r5_5',
    section: 'reading',
    part: 5,
    level: '650-750',
    targetSkill: 'Câu điều kiện loại 1',
    prompt: 'If the supplier ______ the spare parts before noon, our factory can resume production tomorrow.',
    options: ['ships', 'shipped', 'will ship', 'had shipped'],
    correctIndex: 0,
    explanation:
      'Trong câu điều kiện loại 1 diễn tả khả năng có thật ở tương lai, mệnh đề chứa "If" chia thì hiện tại đơn: "ships" (chủ ngữ số ít "the supplier").',
    relatedWordIds: ['v_delivery'],
  },
  {
    id: 'm2_r6_1',
    section: 'reading',
    part: 6,
    level: '650-750',
    targetSkill: 'Liên từ logic (Therefore / However)',
    passageTitle: 'Memo — Updating Vendor Contracts',
    passageMeta: 'To: Procurement Team · From: Operations Director',
    passage:
      'Two regional courier services raised their delivery fees by 10 percent this quarter. ______, we are inviting bids from three alternative providers to keep our shipping costs within budget.',
    prompt: 'Choose the best transition word.',
    options: ['However', 'Therefore', 'Meanwhile', 'Otherwise'],
    correctIndex: 1,
    explanation:
      'Câu trước nêu nguyên nhân (nhà vận chuyển tăng giá 10%), câu sau nêu kết quả hành động (mời thầu 3 nhà cung cấp khác). Chọn "Therefore" (do đó).',
    relatedWordIds: ['v_budget', 'v_expense'],
  },
  {
    id: 'm2_r7_1',
    section: 'reading',
    part: 7,
    level: '650-750',
    targetSkill: 'Kiểm chứng thông tin chi tiết',
    passageTitle: 'Announcement — Office Relocation',
    passageMeta: 'Date: September 2 · Harborview Consulting',
    passage:
      'Harborview Consulting will relocate to the Harbor Tower on October 14. During the weekend of October 12–13, email access will remain active, though phone lines will be briefly unavailable. Clients wishing to schedule in-person consultations before the move should contact Ms. Patel prior to October 8.',
    prompt: 'What will continue to work during the moving weekend?',
    options: [
      'In-person client consultations',
      'Office phone lines',
      'Company email access',
      'Reception desk deliveries',
    ],
    correctIndex: 2,
    explanation:
      'Thông báo ghi rõ: "email access will remain active" (email vẫn hoạt động bình thường), còn đường dây điện thoại sẽ tạm ngắt.',
    relatedWordIds: ['v_client', 'v_schedule'],
  },
  {
    id: 'm2_r7_2',
    section: 'reading',
    part: 7,
    level: '650-750',
    targetSkill: 'Đối chiếu mốc thời gian',
    passageTitle: 'Announcement — Office Relocation',
    passageMeta: 'Date: September 2 · Harborview Consulting',
    passage:
      'Harborview Consulting will relocate to the Harbor Tower on October 14. During the weekend of October 12–13, email access will remain active, though phone lines will be briefly unavailable. Clients wishing to schedule in-person consultations before the move should contact Ms. Patel prior to October 8.',
    prompt: 'By when should clients contact Ms. Patel for an in-person meeting before the move?',
    options: ['Before October 8', 'On October 12', 'On October 13', 'After October 14'],
    correctIndex: 0,
    explanation:
      'Cụm "prior to October 8" đồng nghĩa trực tiếp với "Before October 8".',
    relatedWordIds: ['v_deadline'],
  },
];

export const FOUNDATION_AND_INTERMEDIATE_SETS: DailyTestSet[] = [
  {
    id: 'foundation_balanced_01',
    title: 'Khởi động 550 → 650 · Bộ 1',
    subtitle: 'Câu hỏi nghe trực tiếp, từ loại & thì cơ bản và email ngắn dễ tiếp cận.',
    level: '550-650',
    estimatedMinutes: 10,
    questionIds: [
      'f1_l2_1',
      'f1_l2_2',
      'f1_l3_1',
      'f1_l4_1',
      'f1_r5_1',
      'f1_r5_2',
      'f1_r5_3',
      'f1_r5_4',
      'f1_r6_1',
      'f1_r7_1',
    ],
  },
  {
    id: 'foundation_grammar_02',
    title: 'Nền tảng Ngữ pháp & Đọc · Bộ 2',
    subtitle: 'Luyện chắc họ từ (N/V/Adj/Adv), thì cơ bản và kỹ năng tìm ý chính nhanh.',
    level: '550-650',
    estimatedMinutes: 8,
    questionIds: [
      'f2_r5_1',
      'f2_r5_2',
      'f2_r5_3',
      'f2_r5_4',
      'f2_r5_5',
      'f2_r5_6',
      'f2_r6_1',
      'f2_r7_1',
    ],
  },
  {
    id: 'foundation_listening_03',
    title: 'Nghe phản xạ cơ bản · Bộ 3',
    subtitle: 'Tập trung bắt từ khóa Who/When/Where/How much và ý chính thông báo.',
    level: '550-650',
    estimatedMinutes: 7,
    questionIds: ['f3_l2_1', 'f3_l2_2', 'f3_l2_3', 'f3_l3_1', 'f3_l3_2', 'f3_l4_1'],
  },
  {
    id: 'intermediate_balanced_01',
    title: 'Tăng tốc 650 → 750 · Bộ 1',
    subtitle: 'Làm quen paraphrase Part 3–4, bị động và câu hỏi gián tiếp mức vừa.',
    level: '650-750',
    estimatedMinutes: 12,
    questionIds: [
      'm1_l2_1',
      'm1_l2_2',
      'm1_l3_1',
      'm1_l4_1',
      'm1_r5_1',
      'm1_r5_2',
      'm1_r5_3',
      'm1_r5_4',
      'm1_r6_1',
      'm1_r7_1',
    ],
  },
  {
    id: 'intermediate_reading_02',
    title: 'Kỹ năng Đọc & Bẫy ngữ pháp · Bộ 2',
    subtitle: 'Đại từ quan hệ, phân từ V-ing/V-ed, liên từ logic và đọc hiểu đối chiếu.',
    level: '650-750',
    estimatedMinutes: 10,
    questionIds: [
      'm2_r5_1',
      'm2_r5_2',
      'm2_r5_3',
      'm2_r5_4',
      'm2_r5_5',
      'm2_r6_1',
      'm2_r7_1',
      'm2_r7_2',
    ],
  },
];
