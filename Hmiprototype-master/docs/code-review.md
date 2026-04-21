# コードレビュー: HMI Prototype

レビュー日: 2026-04-21  
対象ブランチ: `claude/code-review-changelog-fMLhd`  
対象コミット範囲: `0501476` → `100d2cb`（全 8 コミット）

---

## プロジェクト概要

**種別**: React + Three.js ベースの 3D 建設機械シミュレーター（油圧ショベル / 大型ドーザー / ダンプトラック）  
**技術スタック**: React 19, TypeScript, Vite 6.3.5, Three.js 0.182, @react-three/fiber & drei, TailwindCSS, Radix UI  
**コード規模**: TypeScript/TSX 約 10,000 行 / 80+ ファイル

---

## コミット別変更サマリー

| ハッシュ | メッセージ | 主な変更内容 |
|---------|-----------|------------|
| `100d2cb` | Add Supabase signed URLs for 3D model assets | `.env.example` に署名付き URL を追加 |
| `51d9c83` | Update Supabase Storage signed URLs for all 3D model assets | 全モデル URL を更新 |
| `419fd79` | fix: vite-env.d.ts の型定義を完成させ、空 URL の preload 問題を修正 | `vite-env.d.ts` の型完成、preload ガード追加 |
| `d64c8e6` | fix: pin unpinned dependency versions in package.json | `package.json` 全依存バージョンを固定 |
| `96f881a` | perf: reduce GC pressure in useFrame loops and fix setState-per-frame | `useFrame` 内の GC 削減・フレーム毎 setState を修正 |
| `781fc87` | fix: add React.StrictMode and safe root element check in main.tsx | StrictMode 追加、ルート要素の null チェック |
| `dd07f94` | refactor: split App.tsx God Component into hooks and components | App.tsx を hooks / components に分割 |
| `85692c0` | fix: correct Mesh type error and align env var names in environment config | Mesh 型エラー修正、環境変数名統一 |

---

## 変更ファイル一覧

```
.env.example                          追加・更新
package-lock.json                     更新
package.json                          更新（バージョン固定）
src/App.tsx                           大規模リファクタリング
src/components/CameraController.tsx   更新
src/components/DebugPanel.tsx         新規追加
src/components/EnvironmentObject.tsx  更新
src/components/GameController.tsx     更新
src/components/GuidanceDisplay.tsx    更新
src/components/LargeDozer.tsx         更新
src/components/MachineController.tsx  更新
src/components/VehicleSelector.tsx    新規追加
src/components/ViewSettingsPanel.tsx  新規追加
src/config/environment.ts             新規追加
src/hooks/useEnvironmentConfig.ts     新規追加
src/hooks/useGridConfig.ts            新規追加
src/hooks/useViewConfig.ts            新規追加
src/main.tsx                          更新
src/types/viewConfig.ts               新規追加
src/utils/excavatorKinematics.ts      新規追加
src/vite-env.d.ts                     更新
```

---

## 問題点・指摘事項

### CRITICAL（セキュリティ・正確性）

#### 1. Supabase 署名付き URL の露出
- **ファイル**: `.env.example`
- **内容**: JWT トークンを含む完全な署名付き URL が 14 本リポジトリに含まれている。  
  `.env.example` はバージョン管理されるため、トークンが公開状態になっている。
- **推奨対応**:
  - サーバーサイドで都度 URL を生成する API エンドポイント (`GET /api/models/:id`) を実装する
  - トークン有効期限を 1 時間以内に短縮する
  - 現在公開されているトークンを即時失効させる
  - Supabase バケットに CORS 制限を設定する

#### 2. `Math.random()` による ID 生成
- **ファイル**: `src/hooks/useEnvironmentConfig.ts:74, 98`
- **内容**: オブジェクト ID を `Math.random().toString(36).substr(2, 9)` で生成しており、衝突リスクがある。
- **推奨対応**: `crypto.randomUUID()` または `nanoid` を使用する

#### 3. `acos()` の入力値検証なし
- **ファイル**: `src/components/MachineController.tsx:115`
- **内容**: `Math.acos(K/R)` の計算前に `K/R ∈ [-1, 1]` の検証がなく、`NaN` が発生し得る。
- **推奨対応**:
  ```typescript
  const ratio = Math.max(-1, Math.min(1, K / R));
  const angle = Math.acos(ratio);
  ```

#### 4. `GameController` の `vehicleType` 型定義漏れ
- **ファイル**: `src/components/GameController.tsx:62`
- **内容**: `vehicleType` が `GameControllerProps` インターフェースに定義されていないが、関数本体で使用されている。TypeScript のインターセクション型でパッチしているが、props 定義と実態が乖離している。
- **推奨対応**: `GameControllerProps` に `vehicleType` を正式に追加する

#### 5. ニュートン・ラフソン法の収束ガードなし
- **ファイル**: `src/components/GameController.tsx:201–260`
- **内容**: 機械制御の角度計算で傾きがゼロに近い場合、無限ループになり得る。
- **推奨対応**: 最大反復回数制限とフォールバックを追加する

---

### HIGH（バグ・パフォーマンス）

#### 6. Props Drilling が深刻
- **ファイル**: `src/App.tsx:142–268`
- **内容**: `Scene3D` に 20+ 個の props を渡しており、`MachineController`・`GameController` にも多数の state setter を受け渡している。
- **推奨対応**: `useContext` / Zustand / Jotai 等のグローバル状態管理を導入する

#### 7. `handleSnapToEdge` の null 参照リスク
- **ファイル**: `src/App.tsx:75–85`
- **内容**: `cuttingEdgeRef.current` に null チェックがないため、ref が未設定の状態で呼ばれると例外が発生する。
- **推奨対応**:
  ```typescript
  if (!cuttingEdgeRef.current) return;
  ```

#### 8. `Scene3D` が `React.memo` でラップされていない
- **ファイル**: `src/components/Scene3D.tsx`
- **内容**: Three.js レンダリングは高コストだが、親の state が変わるたびに全体が再レンダリングされる。
- **推奨対応**: `React.memo` でラップし、カスタム比較関数を使用する

#### 9. `CameraController` の `targetPosition` 依存配列コメントアウト
- **ファイル**: `src/components/CameraController.tsx:101`
- **内容**: コメント「Removed targetPosition from dep array」は問題を隠蔽している。stale closure が発生し得る。
- **推奨対応**: 依存関係の根本原因を解消し、`useRef` で最新値を保持するパターンに切り替える

---

### MEDIUM（コード品質）

#### 10. 型リテラル `'true'` の使用
- **ファイル**: `src/types/viewConfig.ts:6, 7`
- **内容**: `sideViewMode: 'true' | 'diagonal'` は文字列 `'true'` を boolean 代わりに使用しており、意図が不明瞭。
- **推奨対応**: `'straight' | 'diagonal'` または `boolean` に変更する

#### 11. `any` キャスト
- **ファイル**: `src/hooks/useEnvironmentConfig.ts:112`, `src/components/TargetSurfacePanel.tsx:25`
- **内容**: `value as any` でキャストしており、TypeScript の型安全性を無効化している。
- **推奨対応**: 適切なジェネリック型またはユニオン型に変更する

#### 12. ε（イプシロン）値がマジックナンバー
- **ファイル**: `GameController.tsx`, `MachineController.tsx`, `TerrainGrid.tsx` 等複数箇所
- **内容**: `< 0.0001`, `< 0.00001`, `< 0.000001` 等が散在しており、意図が不明。
- **推奨対応**: `constants.ts` に名前付き定数としてまとめる

#### 13. コメントアウトされた `console.log`
- **ファイル**: `src/components/EnvironmentMesh.tsx:103–183` 他
- **内容**: デバッグログが多数コメントアウトされたまま残っている。
- **推奨対応**: 削除するか、`import.meta.env.DEV` フラグで制御するデバッグモードに統合する

---

### LOW（スタイル・保守性）

#### 14. モデル preload がコメントアウト
- **ファイル**: `src/components/Excavator.tsx:108–113`
- **内容**: preload が無効化されており、初回ロード時のパフォーマンスが低下する。
- **推奨対応**: 意図的に無効化しているなら理由をコメントに記載する

#### 15. `DumpTruck` のスケール `0.00001`
- **ファイル**: `src/components/DumpTruck.tsx:27`
- **内容**: 極端に小さいスケール値はモデルの座標系不一致を示唆している。
- **推奨対応**: モデルの単位系を正規化する

#### 16. Vite エイリアス設定が過剰
- **ファイル**: `vite.config.ts:11–48`
- **内容**: バージョン固有のエイリアスが多数あり、依存関係の重複を示している。
- **推奨対応**: `npm dedupe` を実行してから不要なエイリアスを削除する

#### 17. 環境別設定ファイルがない
- **ファイル**: `.env.example`
- **内容**: 開発・ステージング・本番環境の設定が分離されていない。
- **推奨対応**: `.env.development`, `.env.staging`, `.env.production` を用意する

---

## 良い点

- `src/utils/excavatorKinematics.ts`: 数学的に正確で、適切にコメントされた順運動学計算
- `src/config/environment.ts`: 環境変数の一元管理と validation wrapper の導入
- `src/hooks/useGridConfig.ts`, `useViewConfig.ts`: 関心の分離が適切に行われたカスタムフック
- `src/main.tsx`: `StrictMode` の追加とルート要素の安全な null チェック
- `ModelErrorBoundary`: Three.js モデルのロード失敗を適切にキャッチ
- `package.json`: 全依存バージョンの固定（再現性の確保）
- `GameController`: キーボードイベントリスナーの適切なクリーンアップ

---

## 優先対応ロードマップ

### 即時対応（Critical）
1. 漏洩した Supabase トークンの失効と、サーバーサイド URL 生成の実装
2. `Math.random()` ID を `crypto.randomUUID()` に置き換え
3. `acos()` への入力値クランプ追加
4. `GameController` の `vehicleType` 型定義修正

### 近期対応（High）
5. `handleSnapToEdge` に null ガード追加
6. `Scene3D` を `React.memo` でラップ
7. `CameraController` の stale closure 解消
8. グローバル Error Boundary の追加

### 中期対応（Medium）
9. `viewConfig.ts` の型リテラル修正
10. ε 値を名前付き定数に集約
11. `any` キャストの除去
12. コメントアウトログの整理

---

## 型安全性スコア: 7/10

**強み**: コンポーネント Props の型定義、ViewConfig 型、Kinematics 型  
**弱み**: `any` キャスト 3 箇所、文字列リテラル `'true'`、`useThree()` controls の `unknown` キャスト
