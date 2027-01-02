const totalAmount = 490_000;

export const webMockData = {
  branch: {
    id: 'branch-q1',
    name: 'Chi nhánh Quận 1',
  },
  table: {
    id: 'table-05',
    name: 'Bàn 05',
  },
  member: {
    cardNumber: 'SRMS-8899',
    customerName: 'Trần Văn An',
    pointsBalance: 320,
  },
  session: {
    id: 'session-005',
    tableId: 'table-05',
    startedAt: '2027-01-02T07:00:00Z',
  },
  menusByBranch: {
    'branch-q1': [
      {
        id: 'lau-thai-tomyum',
        name: 'Lẩu Thái Tomyum',
        category: 'Lẩu',
        priceAmount: 250_000,
        status: 'Available',
        image: '/assets/dish-lau-thai-tomyum.png',
      },
      {
        id: 'thit-bo-my',
        name: 'Thịt bò Mỹ',
        category: 'Món nhúng',
        priceAmount: 120_000,
        status: 'Available',
        image: '/assets/dish-thit-bo-my.png',
      },
      {
        id: 'suon-nuong-tang-bbq',
        name: 'Sườn nướng tảng BBQ',
        category: 'Món nướng',
        priceAmount: 180_000,
        status: 'Unavailable',
        image: null,
      },
    ],
  },
  orders: [
    {
      id: 'order-005',
      code: 'DH005',
      sessionId: 'session-005',
      totalAmount,
      expectedPoints: Math.floor(totalAmount / 10_000),
      createdAt: '2027-01-02T07:15:00Z',
      items: [
        {
          dishId: 'lau-thai-tomyum',
          dishName: 'Lẩu Thái Tomyum',
          quantity: 1,
          unitPrice: 250_000,
          status: 'Done',
          readyAt: '2027-01-02T07:45:00Z',
        },
        {
          dishId: 'thit-bo-my',
          dishName: 'Thịt bò Mỹ',
          quantity: 2,
          unitPrice: 120_000,
          status: 'Done',
          readyAt: '2027-01-02T07:40:00Z',
        },
      ],
    },
  ],
};
