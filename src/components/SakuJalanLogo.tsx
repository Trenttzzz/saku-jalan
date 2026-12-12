export function SakuJalanLogo() {
  return (
    <div
      className="flex h-9 w-9 items-center justify-center rounded-[10px] bg-primary border border-[#143326] shrink-0"
      aria-hidden="true"
    >
      <svg
        width="26"
        height="26"
        viewBox="0 0 32 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Subtle journey horizon arc leading to terracotta REC/waypoint dot */}
        <path
          d="M8 10.2C10.8 7.6 14.2 6.8 18 7.8"
          stroke="#FAF8F5"
          strokeWidth="1.9"
          strokeLinecap="round"
        />
        <circle cx="22.8" cy="8.4" r="2.5" fill="#C85A32" />

        {/* Tactile travel pocket ("Saku") silhouette */}
        <path
          d="M7.5 13.5H24.5V20.2C24.5 23.13 22.13 25.5 19.2 25.5H12.8C9.87 25.5 7.5 23.13 7.5 20.2V13.5Z"
          stroke="#FAF8F5"
          strokeWidth="1.9"
          strokeLinejoin="round"
        />

        {/* Centered 3-bar field-recorder voice waveform inside the pocket */}
        <path
          d="M12.5 18V21M16 16.5V22.5M19.5 17.75V21.25"
          stroke="#FAF8F5"
          strokeWidth="1.9"
          strokeLinecap="round"
        />
      </svg>
    </div>
  );
}
