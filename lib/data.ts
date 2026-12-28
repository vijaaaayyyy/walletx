export type TxType = 'debit' | 'credit'

export type Transaction = {
  id: string
  date: string
  type: TxType
  category: string
  merchant: string
  amount: number
  method: string
  ref: string
  note: string
  tampered?: { oldAmount: number }
}

export type CardSelection = 'all' | '8026' | '4417'

export function transactionsForCard(txs: Transaction[], selection: CardSelection) {
  return selection === 'all' ? txs : txs.filter(tx => tx.method === `Card ending ${selection}`)
}

export type SortKey = 'newest' | 'oldest' | 'amountDesc' | 'amountAsc' | 'merchant'

export type Filters = {
  query: string
  type: 'all' | TxType
  category: string
  min: number | null
  max: number | null
  from: string
  to: string
  sort: SortKey
}

export const DEFAULT_FILTERS: Filters = {
  query: '',
  type: 'all',
  category: 'all',
  min: null,
  max: null,
  from: '',
  to: '',
  sort: 'newest',
}

export const SEED_TRANSACTIONS: Transaction[] = [
  { id: 'TX-1001', date: '2026-11-02T15:12:00', type: 'debit', category: 'Food & Drink', merchant: 'Blue Tokai Coffee', amount: 450, method: 'UPI', ref: 'UPI-8821340', note: 'Cold brew plus a bag of beans, Indiranagar outlet' },
  { id: 'TX-1002', date: '2026-11-08T09:05:00', type: 'debit', category: 'Bills & Utilities', merchant: 'Airtel Postpaid', amount: 749, method: 'Auto-debit', ref: 'AIR-4471920', note: 'Monthly mobile bill' },
  { id: 'TX-1003', date: '2026-11-14T18:40:00', type: 'credit', category: 'Income', merchant: 'Quantum Club Stipend', amount: 5000, method: 'Bank transfer', ref: 'NEFT-9903112', note: 'Travel reimbursement for the workshop' },
  { id: 'TX-1004', date: '2026-11-21T12:26:00', type: 'debit', category: 'Shopping', merchant: 'Amazon', amount: 1299, method: 'Card ending 4417', ref: 'AMZ-7730219', note: 'Keyboard switches and keycaps' },
  { id: 'TX-1005', date: '2026-11-27T23:48:00', type: 'debit', category: 'Food & Drink', merchant: 'Swiggy', amount: 238, method: 'UPI', ref: 'UPI-5510994', note: 'Late night biryani order' },
  { id: 'TX-1006', date: '2026-12-01T08:15:00', type: 'debit', category: 'Transport', merchant: 'Namma Metro', amount: 60, method: 'Metro card', ref: 'MTR-2201845', note: 'Metro card top-up for December' },
  { id: 'TX-1007', date: '2026-12-03T19:30:00', type: 'debit', category: 'Transfer', merchant: 'Rahul (hostel rent)', amount: 6500, method: 'UPI', ref: 'UPI-3301277', note: 'November room rent share' },
  { id: 'TX-1008', date: '2026-12-05T21:10:00', type: 'credit', category: 'Transfer', merchant: 'Rahul (hostel rent)', amount: 500, method: 'UPI', ref: 'UPI-3308812', note: 'Returned his share of the pizza' },
  { id: 'TX-1009', date: '2026-12-09T20:02:00', type: 'debit', category: 'Food & Drink', merchant: 'Swiggy', amount: 483, method: 'UPI', ref: 'UPI-5511803', note: 'Group order for four people' },
  { id: 'TX-1010', date: '2026-12-12T00:30:00', type: 'debit', category: 'Subscriptions', merchant: 'Spotify Premium', amount: 119, method: 'Card ending 4417', ref: 'SPT-1004517', note: 'Student plan, auto-renewed' },
  { id: 'TX-1011', date: '2026-12-18T16:05:00', type: 'debit', category: 'Food & Drink', merchant: 'Blue Tokai Coffee', amount: 450, method: 'UPI', ref: 'UPI-8829971', note: 'Cold brew, Koramangala outlet' },
  { id: 'TX-1012', date: '2026-12-22T11:52:00', type: 'credit', category: 'Income', merchant: 'Freelance invoice 014', amount: 3500, method: 'Bank transfer', ref: 'NEFT-9907754', note: 'Logo redesign for a club poster' },
  { id: 'TX-1013', date: '2026-09-05T13:05:00', type: 'debit', category: 'Food & Drink', merchant: 'Swiggy', amount: 218, method: 'UPI', ref: 'WX-1013-89534', note: 'Lunch bowl' },
  { id: 'TX-1014', date: '2026-09-22T20:45:00', type: 'debit', category: 'Food & Drink', merchant: 'Swiggy', amount: 384, method: 'UPI', ref: 'WX-1014-43921', note: 'Dinner delivery' },
  { id: 'TX-1015', date: '2026-10-05T09:08:00', type: 'debit', category: 'Food & Drink', merchant: 'Swiggy', amount: 158, method: 'UPI', ref: 'WX-1015-55125', note: 'Breakfast' },
  { id: 'TX-1016', date: '2026-10-23T21:54:00', type: 'debit', category: 'Food & Drink', merchant: 'Swiggy', amount: 312, method: 'UPI', ref: 'WX-1016-18477', note: 'Dosa and juice' },
  { id: 'TX-1017', date: '2026-11-06T12:09:00', type: 'debit', category: 'Food & Drink', merchant: 'Swiggy', amount: 288, method: 'UPI', ref: 'WX-1017-64528', note: 'Lunch delivery' },
  { id: 'TX-1018', date: '2026-11-20T18:21:00', type: 'debit', category: 'Food & Drink', merchant: 'Swiggy', amount: 190, method: 'UPI', ref: 'WX-1018-37558', note: 'Evening snacks' },
  { id: 'TX-1019', date: '2026-12-10T08:19:00', type: 'debit', category: 'Food & Drink', merchant: 'Swiggy', amount: 165, method: 'Card ending 4417', ref: 'WX-1019-99304', note: 'Breakfast before class' },
  { id: 'TX-1020', date: '2026-12-10T13:21:00', type: 'debit', category: 'Food & Drink', merchant: 'Swiggy', amount: 450, method: 'Card ending 8026', ref: 'WX-1020-20035', note: 'Team lunch' },
  { id: 'TX-1021', date: '2026-12-10T20:36:00', type: 'debit', category: 'Food & Drink', merchant: 'Swiggy', amount: 329, method: 'UPI', ref: 'WX-1021-32354', note: 'Dinner delivery' },
  { id: 'TX-1022', date: '2026-12-13T11:29:00', type: 'debit', category: 'Food & Drink', merchant: 'Swiggy', amount: 205, method: 'UPI', ref: 'WX-1022-91173', note: 'Brunch' },
  { id: 'TX-1023', date: '2026-12-16T20:00:00', type: 'debit', category: 'Food & Drink', merchant: 'Swiggy', amount: 389, method: 'UPI', ref: 'WX-1023-39253', note: 'Pizza order' },
  { id: 'TX-1024', date: '2026-12-21T15:09:00', type: 'debit', category: 'Food & Drink', merchant: 'Swiggy', amount: 149, method: 'UPI', ref: 'WX-1024-86562', note: 'Tea and snacks' },
  { id: 'TX-1025', date: '2026-12-26T19:29:00', type: 'debit', category: 'Food & Drink', merchant: 'Swiggy', amount: 515, method: 'Card ending 8026', ref: 'WX-1025-17002', note: 'Weekend dinner' },
  { id: 'TX-1026', date: '2026-09-01T16:20:00', type: 'credit', category: 'Income', merchant: 'Orbit Studio', amount: 8500, method: 'Bank transfer', ref: 'WX-1026-21924', note: 'Internship salary' },
  { id: 'TX-1027', date: '2026-09-07T09:26:00', type: 'debit', category: 'Bills & Utilities', merchant: 'Jio Fiber', amount: 707, method: 'Auto-debit', ref: 'WX-1027-72343', note: 'Broadband plan' },
  { id: 'TX-1028', date: '2026-09-15T09:25:00', type: 'debit', category: 'Subscriptions', merchant: 'YouTube Premium', amount: 89, method: 'Auto-debit', ref: 'WX-1028-46389', note: 'Student membership' },
  { id: 'TX-1029', date: '2026-09-19T19:21:00', type: 'credit', category: 'Shopping', merchant: 'Myntra', amount: 699, method: 'Card ending 4417', ref: 'WX-1029-28012', note: 'Refund for returned shirt' },
  { id: 'TX-1030', date: '2026-10-01T08:01:00', type: 'credit', category: 'Income', merchant: 'Orbit Studio', amount: 8500, method: 'Bank transfer', ref: 'WX-1030-28973', note: 'Internship salary' },
  { id: 'TX-1031', date: '2026-10-07T16:14:00', type: 'debit', category: 'Bills & Utilities', merchant: 'Jio Fiber', amount: 707, method: 'Auto-debit', ref: 'WX-1031-22170', note: 'Broadband plan' },
  { id: 'TX-1032', date: '2026-10-15T10:21:00', type: 'debit', category: 'Subscriptions', merchant: 'YouTube Premium', amount: 89, method: 'Auto-debit', ref: 'WX-1032-10825', note: 'Student membership' },
  { id: 'TX-1033', date: '2026-10-19T20:40:00', type: 'credit', category: 'Shopping', merchant: 'Myntra', amount: 699, method: 'Card ending 4417', ref: 'WX-1033-55732', note: 'Refund for returned shirt' },
  { id: 'TX-1034', date: '2026-11-01T17:35:00', type: 'credit', category: 'Income', merchant: 'Orbit Studio', amount: 8500, method: 'Bank transfer', ref: 'WX-1034-30965', note: 'Internship salary' },
  { id: 'TX-1035', date: '2026-11-07T19:43:00', type: 'debit', category: 'Bills & Utilities', merchant: 'Jio Fiber', amount: 707, method: 'Auto-debit', ref: 'WX-1035-50811', note: 'Broadband plan' },
  { id: 'TX-1036', date: '2026-11-15T16:11:00', type: 'debit', category: 'Subscriptions', merchant: 'YouTube Premium', amount: 89, method: 'Auto-debit', ref: 'WX-1036-80617', note: 'Student membership' },
  { id: 'TX-1037', date: '2026-11-19T15:25:00', type: 'credit', category: 'Shopping', merchant: 'Myntra', amount: 699, method: 'Card ending 4417', ref: 'WX-1037-97119', note: 'Refund for returned shirt' },
  { id: 'TX-1038', date: '2026-12-01T15:21:00', type: 'credit', category: 'Income', merchant: 'Orbit Studio', amount: 8500, method: 'Bank transfer', ref: 'WX-1038-82807', note: 'Internship salary' },
  { id: 'TX-1039', date: '2026-12-07T22:33:00', type: 'debit', category: 'Bills & Utilities', merchant: 'Jio Fiber', amount: 707, method: 'Auto-debit', ref: 'WX-1039-47751', note: 'Broadband plan' },
  { id: 'TX-1040', date: '2026-12-15T18:13:00', type: 'debit', category: 'Subscriptions', merchant: 'YouTube Premium', amount: 89, method: 'Auto-debit', ref: 'WX-1040-83209', note: 'Student membership' },
  { id: 'TX-1041', date: '2026-12-19T21:57:00', type: 'credit', category: 'Shopping', merchant: 'Myntra', amount: 699, method: 'Card ending 4417', ref: 'WX-1041-76389', note: 'Refund for returned shirt' },
  { id: 'TX-1042', date: '2026-10-10T09:56:00', type: 'debit', category: 'Transport', merchant: 'Namma Metro', amount: 300, method: 'Card ending 4417', ref: 'WX-1042-76595', note: 'Travel card recharge' },
  { id: 'TX-1043', date: '2026-12-27T08:05:00', type: 'debit', category: 'Transport', merchant: 'Uber', amount: 236, method: 'Card ending 8026', ref: 'WX-1043-28111', note: 'Ride to campus' },
  { id: 'TX-1044', date: '2026-11-05T12:51:00', type: 'debit', category: 'Shopping', merchant: 'Blinkit', amount: 582, method: 'Card ending 8026', ref: 'WX-1044-89442', note: 'Groceries and supplies' },
  { id: 'TX-1045', date: '2026-11-23T17:50:00', type: 'debit', category: 'Food & Drink', merchant: 'Campus Canteen', amount: 95, method: 'Card ending 8026', ref: 'WX-1045-67286', note: 'Lunch and lime soda' },
  { id: 'TX-1046', date: '2026-11-18T11:13:00', type: 'debit', category: 'Transport', merchant: 'IRCTC', amount: 890, method: 'Card ending 4417', ref: 'WX-1046-27606', note: 'Train reservation' },
  { id: 'TX-1047', date: '2026-12-16T20:58:00', type: 'debit', category: 'Shopping', merchant: 'Lakeside Books', amount: 655, method: 'Card ending 8026', ref: 'WX-1047-86298', note: 'Course materials' },
  { id: 'TX-1048', date: '2026-10-01T08:44:00', type: 'debit', category: 'Transfer', merchant: 'Kiran', amount: 150, method: 'UPI', ref: 'WX-1048-12362', note: 'Share of dinner bill' },
  { id: 'TX-1049', date: '2026-11-20T13:25:00', type: 'debit', category: 'Bills & Utilities', merchant: 'BESCOM', amount: 965, method: 'UPI', ref: 'WX-1049-63595', note: 'Electricity payment' },
  { id: 'TX-1050', date: '2026-12-15T14:30:00', type: 'debit', category: 'Food & Drink', merchant: 'Chai Point', amount: 75, method: 'Card ending 4417', ref: 'WX-1050-67693', note: 'Tea break' },
  { id: 'TX-1051', date: '2026-11-13T12:27:00', type: 'debit', category: 'Shopping', merchant: 'Decathlon', amount: 599, method: 'UPI', ref: 'WX-1051-15216', note: 'Sports equipment' },
  { id: 'TX-1052', date: '2026-12-08T13:55:00', type: 'debit', category: 'Transport', merchant: 'Rapido', amount: 95, method: 'UPI', ref: 'WX-1052-77654', note: 'Ride to metro station' },
  { id: 'TX-1053', date: '2026-11-16T09:56:00', type: 'debit', category: 'Shopping', merchant: 'Campus Print Hub', amount: 120, method: 'UPI', ref: 'WX-1053-64892', note: 'Lab report printing' },
  { id: 'TX-1054', date: '2026-10-16T15:32:00', type: 'credit', category: 'Transfer', merchant: 'Meera', amount: 160, method: 'Card ending 4417', ref: 'WX-1054-31246', note: 'Shared cab fare' },
  { id: 'TX-1055', date: '2026-10-26T22:34:00', type: 'debit', category: 'Shopping', merchant: 'BigBasket', amount: 728, method: 'Card ending 8026', ref: 'WX-1055-33989', note: 'Weekly groceries' },
  { id: 'TX-1056', date: '2026-10-04T18:16:00', type: 'debit', category: 'Food & Drink', merchant: 'Indian Coffee House', amount: 165, method: 'Card ending 8026', ref: 'WX-1056-32652', note: 'Breakfast and coffee' },
  { id: 'TX-1057', date: '2026-09-22T14:14:00', type: 'debit', category: 'Transport', merchant: 'Namma Metro', amount: 300, method: 'UPI', ref: 'WX-1057-10195', note: 'Travel card recharge' },
  { id: 'TX-1058', date: '2026-11-04T21:37:00', type: 'debit', category: 'Transport', merchant: 'Uber', amount: 236, method: 'Card ending 4417', ref: 'WX-1058-49805', note: 'Ride to campus' },
  { id: 'TX-1059', date: '2026-10-09T21:08:00', type: 'debit', category: 'Shopping', merchant: 'Blinkit', amount: 640, method: 'Card ending 8026', ref: 'WX-1059-53175', note: 'Groceries and supplies' },
  { id: 'TX-1060', date: '2026-11-24T11:25:00', type: 'debit', category: 'Food & Drink', merchant: 'Campus Canteen', amount: 110, method: 'Card ending 8026', ref: 'WX-1060-19299', note: 'Lunch and lime soda' },
  { id: 'TX-1061', date: '2026-12-22T11:54:00', type: 'debit', category: 'Transport', merchant: 'IRCTC', amount: 890, method: 'UPI', ref: 'WX-1061-65928', note: 'Train reservation' },
  { id: 'TX-1062', date: '2026-10-18T17:25:00', type: 'debit', category: 'Shopping', merchant: 'Lakeside Books', amount: 245, method: 'Card ending 4417', ref: 'WX-1062-52363', note: 'Course materials' },
  { id: 'TX-1063', date: '2026-11-10T19:39:00', type: 'debit', category: 'Transfer', merchant: 'Kiran', amount: 220, method: 'UPI', ref: 'WX-1063-74120', note: 'Share of dinner bill' },
  { id: 'TX-1064', date: '2026-11-11T21:56:00', type: 'debit', category: 'Bills & Utilities', merchant: 'BESCOM', amount: 752, method: 'UPI', ref: 'WX-1064-16486', note: 'Electricity payment' },
  { id: 'TX-1065', date: '2026-09-06T11:27:00', type: 'debit', category: 'Food & Drink', merchant: 'Chai Point', amount: 125, method: 'Card ending 8026', ref: 'WX-1065-35867', note: 'Tea break' },
  { id: 'TX-1066', date: '2026-10-28T09:24:00', type: 'debit', category: 'Shopping', merchant: 'Decathlon', amount: 599, method: 'Card ending 4417', ref: 'WX-1066-93372', note: 'Sports equipment' },
  { id: 'TX-1067', date: '2026-09-18T19:52:00', type: 'debit', category: 'Transport', merchant: 'Rapido', amount: 68, method: 'UPI', ref: 'WX-1067-37299', note: 'Ride to metro station' },
  { id: 'TX-1068', date: '2026-12-28T16:15:00', type: 'debit', category: 'Shopping', merchant: 'Campus Print Hub', amount: 120, method: 'UPI', ref: 'WX-1068-80357', note: 'Lab report printing' },
  { id: 'TX-1069', date: '2026-12-11T10:53:00', type: 'credit', category: 'Transfer', merchant: 'Meera', amount: 110, method: 'UPI', ref: 'WX-1069-83366', note: 'Shared cab fare' },
  { id: 'TX-1070', date: '2026-11-14T10:13:00', type: 'debit', category: 'Shopping', merchant: 'BigBasket', amount: 672, method: 'Card ending 4417', ref: 'WX-1070-58841', note: 'Weekly groceries' },
  { id: 'TX-1071', date: '2026-11-28T20:53:00', type: 'debit', category: 'Food & Drink', merchant: 'Indian Coffee House', amount: 135, method: 'Card ending 8026', ref: 'WX-1071-26162', note: 'Breakfast and coffee' },
  { id: 'TX-1072', date: '2026-10-08T15:46:00', type: 'debit', category: 'Transport', merchant: 'Namma Metro', amount: 300, method: 'UPI', ref: 'WX-1072-99649', note: 'Travel card recharge' },
  { id: 'TX-1073', date: '2026-09-09T17:58:00', type: 'debit', category: 'Transport', merchant: 'Uber', amount: 210, method: 'Card ending 8026', ref: 'WX-1073-45144', note: 'Ride to campus' },
  { id: 'TX-1074', date: '2026-12-05T12:16:00', type: 'debit', category: 'Shopping', merchant: 'Blinkit', amount: 582, method: 'Card ending 4417', ref: 'WX-1074-63913', note: 'Groceries and supplies' },
  { id: 'TX-1075', date: '2026-10-25T13:49:00', type: 'debit', category: 'Food & Drink', merchant: 'Campus Canteen', amount: 85, method: 'Card ending 8026', ref: 'WX-1075-59246', note: 'Lunch and lime soda' },
  { id: 'TX-1076', date: '2026-09-25T11:11:00', type: 'debit', category: 'Transport', merchant: 'IRCTC', amount: 675, method: 'UPI', ref: 'WX-1076-16150', note: 'Train reservation' },
  { id: 'TX-1077', date: '2026-12-20T13:37:00', type: 'debit', category: 'Shopping', merchant: 'Lakeside Books', amount: 655, method: 'Card ending 8026', ref: 'WX-1077-97001', note: 'Course materials' },
  { id: 'TX-1078', date: '2026-12-17T21:45:00', type: 'debit', category: 'Transfer', merchant: 'Kiran', amount: 220, method: 'Card ending 4417', ref: 'WX-1078-65085', note: 'Share of dinner bill' },
  { id: 'TX-1079', date: '2026-10-27T16:17:00', type: 'debit', category: 'Bills & Utilities', merchant: 'BESCOM', amount: 814, method: 'UPI', ref: 'WX-1079-87845', note: 'Electricity payment' },
  { id: 'TX-1080', date: '2026-09-07T18:33:00', type: 'debit', category: 'Food & Drink', merchant: 'Chai Point', amount: 75, method: 'Card ending 8026', ref: 'WX-1080-99611', note: 'Tea break' },
  { id: 'TX-1081', date: '2026-09-17T11:56:00', type: 'debit', category: 'Shopping', merchant: 'Decathlon', amount: 799, method: 'UPI', ref: 'WX-1081-36786', note: 'Sports equipment' },
  { id: 'TX-1082', date: '2026-12-07T11:34:00', type: 'debit', category: 'Transport', merchant: 'Rapido', amount: 95, method: 'Card ending 4417', ref: 'WX-1082-92677', note: 'Ride to metro station' },
  { id: 'TX-1083', date: '2026-11-30T09:43:00', type: 'debit', category: 'Shopping', merchant: 'Campus Print Hub', amount: 64, method: 'UPI', ref: 'WX-1083-76002', note: 'Lab report printing' },
  { id: 'TX-1084', date: '2026-10-30T22:10:00', type: 'credit', category: 'Transfer', merchant: 'Meera', amount: 160, method: 'UPI', ref: 'WX-1084-74637', note: 'Shared cab fare' },
  { id: 'TX-1085', date: '2026-09-01T14:59:00', type: 'debit', category: 'Shopping', merchant: 'BigBasket', amount: 672, method: 'Card ending 8026', ref: 'WX-1085-86229', note: 'Weekly groceries' },
  { id: 'TX-1086', date: '2026-11-07T13:55:00', type: 'debit', category: 'Food & Drink', merchant: 'Indian Coffee House', amount: 125, method: 'Card ending 4417', ref: 'WX-1086-93608', note: 'Breakfast and coffee' },
  { id: 'TX-1087', date: '2026-09-08T10:51:00', type: 'debit', category: 'Transport', merchant: 'Namma Metro', amount: 200, method: 'UPI', ref: 'WX-1087-82689', note: 'Travel card recharge' },
  { id: 'TX-1088', date: '2026-12-24T18:58:00', type: 'debit', category: 'Transport', merchant: 'Uber', amount: 210, method: 'Card ending 8026', ref: 'WX-1088-79990', note: 'Ride to campus' },
  { id: 'TX-1089', date: '2026-09-28T15:33:00', type: 'debit', category: 'Shopping', merchant: 'Blinkit', amount: 640, method: 'Card ending 8026', ref: 'WX-1089-14082', note: 'Groceries and supplies' },
  { id: 'TX-1090', date: '2026-10-03T17:53:00', type: 'debit', category: 'Food & Drink', merchant: 'Campus Canteen', amount: 95, method: 'Card ending 4417', ref: 'WX-1090-23957', note: 'Lunch and lime soda' },
  { id: 'TX-1091', date: '2026-10-19T17:24:00', type: 'debit', category: 'Transport', merchant: 'IRCTC', amount: 675, method: 'UPI', ref: 'WX-1091-26901', note: 'Train reservation' },
  { id: 'TX-1092', date: '2026-10-13T22:52:00', type: 'debit', category: 'Shopping', merchant: 'Lakeside Books', amount: 245, method: 'Card ending 8026', ref: 'WX-1092-86505', note: 'Course materials' },
  { id: 'TX-1093', date: '2026-12-25T08:32:00', type: 'debit', category: 'Transfer', merchant: 'Kiran', amount: 220, method: 'UPI', ref: 'WX-1093-92279', note: 'Share of dinner bill' },
  { id: 'TX-1094', date: '2026-12-04T14:11:00', type: 'debit', category: 'Bills & Utilities', merchant: 'BESCOM', amount: 752, method: 'Card ending 4417', ref: 'WX-1094-83962', note: 'Electricity payment' },
  { id: 'TX-1095', date: '2026-10-23T22:21:00', type: 'debit', category: 'Food & Drink', merchant: 'Chai Point', amount: 125, method: 'Card ending 8026', ref: 'WX-1095-60789', note: 'Tea break' },
  { id: 'TX-1096', date: '2026-11-26T13:14:00', type: 'debit', category: 'Shopping', merchant: 'Decathlon', amount: 799, method: 'UPI', ref: 'WX-1096-54882', note: 'Sports equipment' },
  { id: 'TX-1097', date: '2026-12-12T13:46:00', type: 'debit', category: 'Transport', merchant: 'Rapido', amount: 49, method: 'UPI', ref: 'WX-1097-39094', note: 'Ride to metro station' },
  { id: 'TX-1098', date: '2026-09-27T18:36:00', type: 'debit', category: 'Shopping', merchant: 'Campus Print Hub', amount: 64, method: 'Card ending 4417', ref: 'WX-1098-54055', note: 'Lab report printing' },
  { id: 'TX-1099', date: '2026-11-12T08:44:00', type: 'credit', category: 'Transfer', merchant: 'Meera', amount: 160, method: 'UPI', ref: 'WX-1099-51149', note: 'Shared cab fare' },
  { id: 'TX-1100', date: '2026-10-22T19:19:00', type: 'debit', category: 'Shopping', merchant: 'BigBasket', amount: 672, method: 'Card ending 8026', ref: 'WX-1100-44962', note: 'Weekly groceries' },
]

export const CATEGORIES: string[] = [...new Set(SEED_TRANSACTIONS.map((tx) => tx.category))].sort()

export const SORT_OPTIONS: { value: SortKey; label: string }[] = [
  { value: 'newest', label: 'Newest first' },
  { value: 'oldest', label: 'Oldest first' },
  { value: 'amountDesc', label: 'Amount: high to low' },
  { value: 'amountAsc', label: 'Amount: low to high' },
  { value: 'merchant', label: 'Merchant: A to Z' },
]

export const TYPE_OPTIONS: { value: 'all' | TxType; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'debit', label: 'Money out' },
  { value: 'credit', label: 'Money in' },
]

export const SEARCH_SUGGESTIONS = ['Swiggy Dec 10', 'Blue Tokai 450', 'Income']

const moneyFormatter = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 })
const dateFormatter = new Intl.DateTimeFormat('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
const timeFormatter = new Intl.DateTimeFormat('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true })

export const formatMoney = (amount: number) => `₹${moneyFormatter.format(amount)}`

export const formatSignedMoney = (amount: number) => {
  if (amount > 0) return `+${formatMoney(amount)}`
  if (amount < 0) return `−${formatMoney(-amount)}`
  return formatMoney(0)
}

export const formatSignedAmount = (tx: Transaction) => `${tx.type === 'credit' ? '+' : '−'}${formatMoney(tx.amount)}`

export const formatDate = (iso: string) => dateFormatter.format(new Date(iso))

export const formatDateTime = (iso: string) => `${formatDate(iso)}, ${timeFormatter.format(new Date(iso))}`

export function searchTerms(query: string): string[] {
  return query.trim().toLowerCase().split(/\s+/).filter(Boolean)
}

function haystack(tx: Transaction): string {
  return [
    tx.id,
    tx.merchant,
    tx.note,
    tx.category,
    tx.type,
    tx.method,
    tx.ref,
    String(tx.amount),
    `₹${tx.amount}`,
  ]
    .join(' ')
    .toLowerCase()
}

const SORTERS: Record<SortKey, (a: Transaction, b: Transaction) => number> = {
  newest: (a, b) => b.date.localeCompare(a.date),
  oldest: (a, b) => a.date.localeCompare(b.date),
  amountDesc: (a, b) => b.amount - a.amount,
  amountAsc: (a, b) => a.amount - b.amount,
  merchant: (a, b) => a.merchant.localeCompare(b.merchant) || b.date.localeCompare(a.date),
}

const months = 'january february march april may june july august september october november december'.split(' ')

const monthNames = months.flatMap(name => [name, name.slice(0, 3)]).join('|')
const namedDate = new RegExp(
  String.raw`\b(?:(${monthNames})\s+(\d{1,2})|(\d{1,2})\s+(${monthNames}))(?:st|nd|rd|th)?\b(?:,?\s+(\d{4})\b)?`,
  'g',
)

export function transactionTerms(query: string) {
  const normalized = query.toLowerCase().replace(/\bsept\b/g, "sep")
    .replace(/\b(\d{1,2})[/-](\d{1,2})[/-](\d{4})\b/g,
      (_, d, m, y) => `${y}-${m.padStart(2, '0')}-${d.padStart(2, '0')}`)
    .replace(namedDate, (_, firstMonth, lastDay, firstDay, lastMonth, year) => {
      const name = firstMonth || lastMonth
      const month = months.findIndex(m => m === name || m.slice(0, 3) === name) + 1
      return `${year ?? ''}-${String(month).padStart(2, '0')}-${(firstDay || lastDay).padStart(2, '0')}`
    })
  return searchTerms(normalized)
}

export function filterTransactions(txs: Transaction[], filters: Filters): Transaction[] {
  const terms = transactionTerms(filters.query)
  const list = txs.filter((tx) => {
    const day = tx.date.slice(0, 10)
    if (terms.length) {
      const text = haystack(tx)
      const month = months[Number(day.slice(5, 7)) - 1]
      if (!terms.every(term => {
        if (/^(?:\d{4})?-\d{2}-\d{2}$/.test(term)) return day.endsWith(term)
        if (months.some(name => name === term || name.slice(0, 3) === term)) {
          return term === month || term === month.slice(0, 3)
        }
        return text.includes(term) || (/^\d{4}(?:-\d{2})?$/.test(term) && day.startsWith(term))
      })) return false
    }
    if (filters.type !== 'all' && tx.type !== filters.type) return false
    if (filters.category !== 'all' && tx.category !== filters.category) return false
    if (filters.min !== null && tx.amount < filters.min) return false
    if (filters.max !== null && tx.amount > filters.max) return false
    if (filters.from && day < filters.from) return false
    if (filters.to && day > filters.to) return false
    return true
  })
  list.sort(SORTERS[filters.sort])
  return list
}
