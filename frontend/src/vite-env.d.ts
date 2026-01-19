/// <reference types="vite" />
/// <reference types="vite-plugin-svgr/client" />

interface ImportMetaEnv {
    readonly VITE_APP_TITLE: string
    // Thêm các biến môi trường khác của bạn ở đây nếu có
}

interface ImportMeta {
    readonly env: ImportMetaEnv
}