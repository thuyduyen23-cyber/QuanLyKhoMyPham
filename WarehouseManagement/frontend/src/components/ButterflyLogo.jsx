import React from 'react';

/**
 * Logo cánh bướm hoa cỏ bay bổng (Botanical Butterfly Silhouette)
 * Lấy cảm hứng từ đường nét mềm mại, uyển chuyển của hoa lá hòa quyện vào cánh bướm nghệ thuật.
 */
export function ButterflyLogo({ className = "w-6 h-6", color = "currentColor", fill = "currentColor", strokeWidth = 1.5 }) {
  return (
    <svg
      viewBox="0 0 120 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="butterflyGrad" x1="10%" y1="10%" x2="90%" y2="90%">
          <stop offset="0%" stopColor="#248277" />
          <stop offset="50%" stopColor="#358F80" />
          <stop offset="100%" stopColor="#88D4AB" />
        </linearGradient>
      </defs>

      {/* Râu bướm dạng dây leo uyển chuyển (Graceful antennae tendrils) */}
      <path
        d="M 52 46 C 49 32, 42 22, 34 20 C 31 19, 29 22, 32 25 C 36 28, 42 32, 46 44"
        stroke={color === "currentColor" ? "currentColor" : color}
        strokeWidth={strokeWidth * 1.2}
        strokeLinecap="round"
      />
      <path
        d="M 58 43 C 58 29, 53 19, 45 16 C 42 15, 41 18, 43 20 C 47 24, 51 29, 52 41"
        stroke={color === "currentColor" ? "currentColor" : color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
      />

      {/* Cánh trên chính (Lá sen đá / Cánh hoa lớn bay bổng - Forewing leaf petal) */}
      <path
        d="M 55 48 C 42 38, 22 28, 16 35 C 10 42, 18 64, 34 68 C 42 70, 49 65, 52 56 Z"
        fill={color === "currentColor" ? "currentColor" : color}
        fillRule="evenodd"
        className="opacity-95"
      />
      {/* Vệt gân hoa trong cánh trên (Inner delicate leaf cutout) */}
      <path
        d="M 23 42 C 28 39, 40 45, 46 54 C 38 58, 26 55, 23 42 Z"
        fill="#FFFFFF"
        opacity="0.9"
      />

      {/* Cánh trên phụ (Lớp cánh hoa thứ hai vươn cao - Second forewing petal) */}
      <path
        d="M 53 45 C 56 32, 68 24, 76 29 C 83 34, 78 52, 67 58 C 61 61, 56 56, 53 45 Z"
        fill={color === "currentColor" ? "currentColor" : color}
        className="opacity-80"
      />
      <path
        d="M 62 36 C 68 35, 73 40, 71 47 C 67 49, 61 46, 62 36 Z"
        fill="#FFFFFF"
        opacity="0.9"
      />

      {/* Cánh dưới (Cánh hoa nhỏ hình giọt nước uốn cong - Hindwing petal) */}
      <path
        d="M 44 65 C 32 65, 14 74, 11 84 C 9 93, 22 97, 33 91 C 41 87, 45 76, 44 65 Z"
        fill={color === "currentColor" ? "currentColor" : color}
        className="opacity-90"
      />
      {/* Vệt gân hoa cánh dưới */}
      <path
        d="M 18 82 C 23 79, 32 82, 34 87 C 28 89, 21 88, 18 82 Z"
        fill="#FFFFFF"
        opacity="0.9"
      />

      {/* Thân bướm thanh mảnh & dải lụa hoa vút bay (Slender body & flowing floral swash) */}
      <path
        d="M 49 46 C 53 54, 52 66, 47 75 C 52 79, 62 82, 73 80 C 88 77, 98 84, 106 93 C 109 96, 111 95, 108 92 C 99 82, 87 75, 71 77 C 61 78, 54 75, 49 71 Z"
        fill={color === "currentColor" ? "currentColor" : color}
      />
    </svg>
  );
}

/**
 * Họa tiết cánh bướm hoa cỏ bay bổng dành cho nền Banner / Card
 * Thay thế hoàn toàn hình ngôi sao Gemini bằng đường nét hoa lá & cánh bướm nghệ thuật sang trọng
 */
export function ButterflyWatermark({ className = "w-64 h-64 text-[#78C6A3]" }) {
  return (
    <svg
      viewBox="0 0 300 240"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="watermarkGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="currentColor" stopOpacity="0.8" />
          <stop offset="100%" stopColor="currentColor" stopOpacity="0.2" />
        </linearGradient>
      </defs>

      {/* Bướm mẹ bay lượn (Main graceful floral butterfly) */}
      <g transform="translate(90, 20) scale(1.3)" stroke="currentColor" fill="none">
        {/* Râu bướm */}
        <path
          d="M 45 42 C 40 28, 30 18, 20 16 C 16 15, 15 18, 18 21 C 23 25, 32 30, 38 42"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        <path
          d="M 50 40 C 51 26, 46 16, 36 13 C 33 12, 32 15, 34 18 C 39 23, 44 28, 45 40"
          strokeWidth="1.2"
          strokeLinecap="round"
        />

        {/* Cánh trên lớn (Lá hoa vươn mở) */}
        <path
          d="M 48 45 C 32 34, 10 22, 4 30 C -2 38, 8 62, 26 67 C 36 69, 44 63, 47 53 Z"
          strokeWidth="1.8"
        />
        <path
          d="M 12 38 C 18 34, 32 42, 38 52"
          strokeWidth="1.2"
          strokeDasharray="2 3"
        />

        {/* Cánh sau lồng lớp */}
        <path
          d="M 46 42 C 50 28, 64 20, 73 26 C 81 32, 75 52, 62 58 C 55 61, 49 55, 46 42 Z"
          strokeWidth="1.6"
        />

        {/* Cánh dưới giọt sương */}
        <path
          d="M 38 64 C 24 64, 4 75, 1 86 C -2 96, 13 100, 26 93 C 35 88, 39 76, 38 64 Z"
          strokeWidth="1.6"
        />
        <path
          d="M 10 82 C 16 78, 26 82, 29 88"
          strokeWidth="1.2"
          strokeDasharray="2 3"
        />

        {/* Thân bướm & dải cuộn uyển chuyển */}
        <path
          d="M 44 44 C 47 54, 46 66, 40 76 C 46 81, 58 84, 72 81 C 90 77, 105 85, 118 96 C 122 100, 126 98, 122 94 C 110 82, 94 74, 74 76 C 62 77, 52 74, 44 68"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
      </g>

      {/* Bướm con bay dập dờn phía sau (Small accompanying butterfly) */}
      <g transform="translate(15, 60) scale(0.65)" stroke="currentColor" fill="none" opacity="0.6">
        <path d="M 40 38 C 36 26, 28 18, 20 16 C 17 15, 16 18, 19 21 C 24 25, 32 28, 35 38" strokeWidth="1.5" strokeLinecap="round" />
        <path d="M 42 42 C 28 32, 8 22, 3 30 C -3 38, 6 60, 22 64 C 31 66, 38 60, 41 50 Z" strokeWidth="1.8" />
        <path d="M 40 40 C 44 26, 56 18, 64 24 C 71 30, 66 48, 55 54 Z" strokeWidth="1.6" />
        <path d="M 33 60 C 20 60, 2 70, 0 80 C -2 89, 11 93, 23 87 C 30 83, 34 72, 33 60 Z" strokeWidth="1.6" />
      </g>

      {/* Các cánh hoa & mầm chồi rơi nhẹ nhàng bay trong gió (Gentle floating petals & botanical tendrils) */}
      <path
        d="M 40 160 C 60 145, 90 155, 105 175 C 95 185, 65 185, 40 160 Z"
        stroke="currentColor"
        strokeWidth="1.2"
        opacity="0.4"
      />
      <path
        d="M 180 180 C 210 165, 245 175, 260 200 C 245 210, 205 210, 180 180 Z"
        stroke="currentColor"
        strokeWidth="1.2"
        opacity="0.35"
      />

      {/* Đường lượn khí động thanh thoát (Graceful breeze curves) */}
      <path
        d="M 10 190 C 70 170, 140 210, 220 190 C 260 180, 285 160, 300 140"
        stroke="currentColor"
        strokeWidth="1"
        strokeDasharray="4 6"
        opacity="0.3"
      />
    </svg>
  );
}

export default ButterflyLogo;
