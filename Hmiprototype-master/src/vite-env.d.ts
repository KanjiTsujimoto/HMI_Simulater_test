/// <reference types="vite/client" />

interface ImportMetaEnv {
  // PC200 Excavator Model URLs
  readonly VITE_MODEL_PC200_LOWER: string
  readonly VITE_MODEL_PC200_BODY: string
  readonly VITE_MODEL_PC200_BOOM: string
  readonly VITE_MODEL_PC200_ARM: string
  readonly VITE_MODEL_PC200_BACKET: string
  // HD DumpTruck Model URL
  readonly VITE_MODEL_HD_DUMP_TRUCK: string
  // D475 Large Dozer Model URLs
  readonly VITE_MODEL_D475_BODY: string
  readonly VITE_MODEL_D475_BLADE: string
  // Environment Object Model URLs
  readonly VITE_MODEL_ENV_CANE: string
  readonly VITE_MODEL_ENV_HUMAN: string
  // Environment Mesh Model URLs
  readonly VITE_MODEL_URL_LIGHT4: string
  readonly VITE_MODEL_URL_LIGHT5: string
  readonly VITE_MODEL_URL_LIGHT6: string
  readonly VITE_MODEL_URL_LIGHT7: string
  readonly VITE_MODEL_URL_MESH_DIVIDE: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
