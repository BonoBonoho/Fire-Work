# GitHub 연결 방법

로컬 Git 저장소는 이미 초기화되어 있고, 첫 커밋까지 완료된 상태입니다.

## 1. GitHub에서 새 저장소 만들기

1. [GitHub](https://github.com) 로그인 후 **New repository** 클릭
2. **Repository name**: `fire-walk` (또는 원하는 이름)
3. **Public** 선택
4. **"Add a README file"**, **".gitignore"** 등은 체크하지 말고 **Create repository**만 클릭 (로컬에 이미 코드가 있음)

## 2. 터미널에서 원격 저장소 연결 및 푸시

프로젝트 폴더에서 실행하세요 (`USERNAME`을 본인 GitHub 아이디로 바꾸세요):

```bash
cd "c:\Users\DP_Ha\Downloads\fire-walk-(파이어워크)"

# 원격 저장소 추가 (저장소 이름이 fire-walk인 경우)
git remote add origin https://github.com/USERNAME/fire-walk.git

# 기본 브랜치를 main으로 맞추고 푸시
git branch -M main
git push -u origin main
```

저장소 이름을 다르게 만들었다면 URL만 해당 이름으로 바꾸면 됩니다.

- 예: `https://github.com/USERNAME/내저장소이름.git`

## 3. 이후 Vercel 배포

GitHub에 푸시한 뒤 [vercel.com](https://vercel.com)에서 **Import Project** → 해당 저장소 선택 → 환경 변수 `GEMINI_API_KEY` 설정 후 Deploy 하면 됩니다.
