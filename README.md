# TWIN CIPHER — MANATY LAB / ML-09

中学2年・連立方程式。画面表示版はv2.0.1 RC。`index.html` をブラウザで開いて利用できます。全9ステージ（表示06は比、07はA=B=C、08は3元1次。内部記録IDとは区別）。日本語・英語・簡体字中国語の表示切替、FUN／SIMPLE、60秒チャレンジ、金・銀認定証と卒業証明書を実装。名前入力は賞状生成時のみ任意、名前の保存・外部送信なし。学習記録・自己ベストは端末内保存、削除可能。現行版の検証範囲と残課題は [Phase 4 QA](tests/QA.md) に記録する。旧版の通過実績を現行版の合格とは扱わない。

## 利用条件（日本語）

© 2026 MANATY LAB. All rights reserved.

本教材は、個人学習、家庭学習、学校・学習塾等での授業（有料の授業・講座を含む）に無料でご利用いただけます。

公開URLの共有、Google Classroom等へのリンク掲載、授業での画面投影、学習成果としての賞状の保存・提出、SNS・YouTube・ブログ等での教材紹介は自由に行えます。

第三者素材等を除き、著作権はMANATY LABの権利者に帰属します。第三者素材の個別の権利条件を尊重し、本条件は法令やGitHub利用規約に基づく権利を妨げません。

権利者の許可なく、ソースコードや改変版を再配布すること、教材そのものを販売すること、有料コンテンツとして再配信することは禁止します。

## Terms (English)

© 2026 MANATY LAB. All rights reserved.

This learning resource is free to use for individual study, home learning, and instruction at schools, tutoring centers, and similar educational settings, including paid lessons and courses.

You may share the public URL, post links in Google Classroom or similar services, project the resource during lessons, save or submit certificates as evidence of learning, and introduce the resource on social media, YouTube, blogs, and similar platforms.

Except for third-party materials and similar content, copyright belongs to the rights holder of MANATY LAB. Individual rights and conditions for third-party materials must be respected. These terms do not restrict rights granted by applicable law or the GitHub Terms of Service.

Without permission from the rights holder, redistribution of the source code or modified versions, sale of the resource itself, and redistribution as paid content are prohibited.

## Third-party materials

CMU Serif Bold / BoldItalic: SIL Open Font License 1.1. See FONT-LICENSE.txt. 共通利用条件はフォントのライセンスに優先しません。

共通利用条件: https://manaty-bit.github.io/math-app-portal/terms.html

## 初期版の公開管理記録（現行仕様はtests/QA.mdを参照）

- 正式公開候補は `index.html`。旧版 `review/index.html` は比較用。
- JavaScript構文、生成問題1,100題、模擬DOM上の通常36回・発展36回の通し計算、認定・タイマーを検証。
- GitHub Actions Browser test #1 成功（5サイズの初期表示、言語切替、FUN/SIMPLE、代表計算、PNGダウンロード、60秒チャレンジ）。全画面の翻訳・長い操作経路の目視、Pages配信先の起動確認は未完了。ポータルには準備中で登録済み。配信先確認・残存確認後に公開済みへ変更する。
- 1ステージの1問クリアを認定単位とする。初回判定全正解で金、再挑戦で銀、最高認定を保持。ステージ0を除く全8ステージ銀以上で卒業。賞状は試験成績・本人確認の証明ではない。
- 60秒チャレンジは基本的な二元連立の4択。誤答−5秒、3連続正解目以降正解ごとに＋1秒。クラスリレーは未実装。

## v1.1 RC 追加

- STAGE 00：6組のうち条件①を満たす3組を見つけた後に条件②を中かっことともに表示。同じ6組のうち両方を満たす唯一の組を選ぶ。誤答には代入結果を表示。
- ランダム演習・コンボ：STAGE 01–05・07–08から複数選択。選択範囲をシャッフルして1巡ずつ出題。時間制限なし。すべての未知数を数字ボタンで入力、分数は上下表示。有理数として正確に判定し、約分前の分数も受理。誤答でコンボリセット、同じ問題に再挑戦。最高コンボと範囲を端末内保存・削除可能。従来の60秒チャレンジは別モードとして維持。
- 生成検証：導入500題、演習700題（分数解100題含む）。

## v1.2 RC

- 表示順：STAGE 06 A=B=C型、07 3元1次連立方程式、08 総合チャレンジ。内部IDは変更せず、クリア記録・認定証・出題範囲の保存値を維持。総合は基礎から発展まで7種類をランダム出題。
- 基礎（青）・応用（緑）・発展（紫）・総合（紺と金）の配色。ホームをコンパクト化し、ランダム演習の入口を強調。

- コンボ演習の範囲設定に「STAGE 01からどこまで」をワンタップで選ぶボタンを追加。01〜07を指定でき、08総合に相当する全範囲は07まで。00は概念理解の選択問題のため数値入力演習の対象外。個別のON/OFFと端末内保存も維持。範囲別の140問を検証。
