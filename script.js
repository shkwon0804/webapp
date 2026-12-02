// ========================================
// Supabase 설정
// ========================================

// Supabase 프로젝트 URL
const SUPABASE_URL = "https://nzfwykdmjfxejmfduztl.supabase.co";

// Supabase Publishable Key
const SUPABASE_KEY = "sb_publishable_cAyBXeH7OK5T1euiCxDyLg_W4SJz_F8";

// Supabase 연결
// 변수 이름은 supabase가 아니라 db 사용
const db = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_KEY
);


// ========================================
// 로그인 / 회원가입 요소 가져오기
// ========================================

const authScreen = document.getElementById("authScreen");
const appScreen = document.getElementById("appScreen");

const emailInput = document.getElementById("emailInput");
const passwordInput = document.getElementById("passwordInput");

const signupButton = document.getElementById("signupButton");
const loginButton = document.getElementById("loginButton");
const logoutButton = document.getElementById("logoutButton");

const authMessage = document.getElementById("authMessage");
const userEmail = document.getElementById("userEmail");


// ========================================
// 가계부 요소 가져오기
// ========================================

// 날짜
const dateInput = document.getElementById("date");

// 수입 / 지출
const typeInput = document.getElementById("type");

// 카테고리
const categoryInput = document.getElementById("category");

// 내용
const contentInput = document.getElementById("content");

// 금액
const amountInput = document.getElementById("amount");

// 추가 버튼
const addButton = document.getElementById("addButton");

// 내역 목록
const transactionList = document.getElementById("transactionList");

// 빈 목록 메시지
const emptyMessage = document.getElementById("emptyMessage");

// 전체 삭제 버튼
const deleteAllButton = document.getElementById("deleteAllButton");

// 총수입
const totalIncome = document.getElementById("totalIncome");

// 총지출
const totalExpense = document.getElementById("totalExpense");

// 잔액
const balance = document.getElementById("balance");

// 경고 메시지
const warningMessage = document.getElementById("warningMessage");


// ========================================
// 거래 내역
// ========================================

// 거래 내역은 Supabase에서 가져옴
let transactions = [];


// ========================================
// 오늘 날짜 기본값
// ========================================

const today = new Date();

const year = today.getFullYear();

const month = String(today.getMonth() + 1).padStart(2, "0");

const day = String(today.getDate()).padStart(2, "0");

dateInput.value = `${year}-${month}-${day}`;


// ========================================
// 카테고리 설정
// ========================================

const incomeCategories = [
    {
        name: "월급",
        emoji: "💰"
    },
    {
        name: "용돈",
        emoji: "🤑"
    },
    {
        name: "기타",
        emoji: "📌"
    }
];

const expenseCategories = [
    {
        name: "식비",
        emoji: "🍚"
    },
    {
        name: "교통",
        emoji: "🚌"
    },
    {
        name: "쇼핑",
        emoji: "🛍️"
    },
    {
        name: "생활",
        emoji: "🏠"
    },
    {
        name: "기타",
        emoji: "📌"
    }
];


// ========================================
// 카테고리 변경 함수
// ========================================

function updateCategories() {

    categoryInput.innerHTML = "";

    let categories;

    if (typeInput.value === "수입") {
        categories = incomeCategories;
    } else {
        categories = expenseCategories;
    }

    categories.forEach(function(category) {

        const option = document.createElement("option");

        option.value = category.name;

        option.textContent =
            `${category.emoji} ${category.name}`;

        categoryInput.appendChild(option);

    });
}


// 처음 카테고리 설정
updateCategories();


// 수입 / 지출 변경 시 카테고리 변경
typeInput.addEventListener("change", updateCategories);


// ========================================
// 회원가입
// ========================================

signupButton.addEventListener("click", async function() {

    const email = emailInput.value.trim();

    const password = passwordInput.value.trim();


    // 빈칸 확인
    if (email === "" || password === "") {

        authMessage.textContent =
            "이메일과 비밀번호를 입력해주세요.";

        return;
    }


    // 비밀번호 최소 길이 확인
    if (password.length < 6) {

        authMessage.textContent =
            "비밀번호는 6자 이상 입력해주세요.";

        return;
    }


    authMessage.textContent =
        "회원가입 중입니다.";


    const { data, error } = await db.auth.signUp({
        email: email,
        password: password
    });


    if (error) {

        authMessage.textContent =
            "회원가입 실패: " + error.message;

        return;
    }


    // 이메일 인증이 필요한 경우
    if (data.session === null) {

        authMessage.textContent =
            "회원가입이 완료되었습니다. 이메일 인증을 확인해주세요.";

        return;
    }


    authMessage.textContent =
        "회원가입이 완료되었습니다.";

});


// ========================================
// 로그인
// ========================================

loginButton.addEventListener("click", async function() {

    const email = emailInput.value.trim();

    const password = passwordInput.value.trim();


    // 빈칸 확인
    if (email === "" || password === "") {

        authMessage.textContent =
            "이메일과 비밀번호를 입력해주세요.";

        return;
    }


    authMessage.textContent =
        "로그인 중입니다.";


    const { data, error } =
        await db.auth.signInWithPassword({
            email: email,
            password: password
        });


    if (error) {

        authMessage.textContent =
            "로그인 실패: " + error.message;

        return;
    }


    // 로그인 성공
    showApp(data.user);

});


// ========================================
// 로그아웃
// ========================================

logoutButton.addEventListener("click", async function() {

    const { error } = await db.auth.signOut();


    if (error) {

        alert(error.message);

        return;
    }


    // 화면의 거래 내역 비우기
    clearTransactions();

    showLogin();

});


// ========================================
// 로그인 화면 보여주기
// ========================================

function showLogin() {

    authScreen.style.display = "flex";

    appScreen.style.display = "none";

    userEmail.textContent = "";

}


// ========================================
// 가계부 화면 보여주기
// ========================================

function showApp(user) {

    authScreen.style.display = "none";

    appScreen.style.display = "block";


    if (user) {

        userEmail.textContent = user.email;

    }

}


// ========================================
// 로그인 상태 확인
// ========================================

async function checkLogin() {

    const { data, error } =
        await db.auth.getSession();


    if (error) {

        alert(error.message);

        showLogin();

        return;
    }


    if (data.session) {

        // 로그인되어 있는 경우
        showApp(data.session.user);

        // 내 거래 내역 불러오기
        await loadTransactions();

    } else {

        // 로그인되어 있지 않은 경우
        showLogin();

    }

}


// 페이지가 시작되면 로그인 상태 확인
checkLogin();


// ========================================
// 로그인 상태 변화 감지
// ========================================

db.auth.onAuthStateChange(async function(event, session) {

    if (session) {

        showApp(session.user);

        // 로그인하면 내 거래 내역 불러오기
        await loadTransactions();

    } else {

        // 로그아웃하면 화면의 내역 비우기
        clearTransactions();

        showLogin();

    }

});


// ========================================
// Supabase에서 내 거래 내역 조회
// ========================================

async function loadTransactions() {

    // ----------------------------------------
    // 불러오는 동안 표시
    // ----------------------------------------

    // 기존 "아직 내역이 없어요" 숨기기
    emptyMessage.style.display = "none";

    // 로딩 메시지 만들기
    emptyMessage.textContent = "⏳ 불러오는 중...";

    // 로딩 메시지 표시
    emptyMessage.style.display = "block";


    // 현재 로그인한 사용자 가져오기
    const {
        data: {
            user
        }
    } = await db.auth.getUser();


    // 로그인 사용자가 없으면 종료
    if (!user) {

        clearTransactions();

        return;
    }


    // ----------------------------------------
    // Supabase에서 데이터 조회
    // ----------------------------------------

    const { data, error } = await db
        .from("transactions")
        .select(
            "id, user_id, date, type, category, description, amount"
        )
        .eq("user_id", user.id)
        .order("date", {
            ascending: false
        });


    // ----------------------------------------
    // 조회 완료
    // ----------------------------------------

    // 로딩 메시지 숨기기
    emptyMessage.style.display = "none";


    // 오류가 발생한 경우
    if (error) {

        alert(error.message);

        transactions = [];

        emptyMessage.textContent = "아직 내역이 없어요";

        emptyMessage.style.display = "block";

        updateSummary();

        return;
    }


    // ----------------------------------------
    // Supabase 데이터를 화면에서 사용하는 형태로 변경
    // ----------------------------------------

    transactions = data.map(function(transaction) {

        return {

            id: transaction.id,

            user_id: transaction.user_id,

            date: transaction.date,

            type: transaction.type,

            category: transaction.category,

            // Supabase의 description을
            // 화면에서는 content로 사용
            content: transaction.description,

            amount: transaction.amount

        };

    });


    // ----------------------------------------
    // 조회 완료 후 목록 표시
    // ----------------------------------------

    displayTransactions();

}


// ========================================
// 가계부 내역 추가
// ========================================

addButton.addEventListener("click", async function() {

    // ----------------------------------------
    // 추가 버튼 잠그기
    // ----------------------------------------

    // 버튼 비활성화
    addButton.disabled = true;

    // 버튼 글자 변경
    addButton.textContent = "저장 중...";


    try {

        const date = dateInput.value;

        const type = typeInput.value;

        const category = categoryInput.value;

        const content = contentInput.value.trim();

        const amount = amountInput.value;


        // ----------------------------------------
        // 빈칸 확인
        // ----------------------------------------

        if (
            date === "" ||
            type === "" ||
            category === "" ||
            content === "" ||
            amount === ""
        ) {

            alert("모든 항목을 입력해주세요.");

            return;
        }


        // ----------------------------------------
        // 현재 로그인한 사용자 가져오기
        // ----------------------------------------

        const {
            data: {
                user
            }
        } = await db.auth.getUser();


        // 로그인 확인
        if (!user) {

            alert("로그인이 필요합니다.");

            return;
        }


        // ----------------------------------------
        // Supabase transactions 테이블에 저장
        // ----------------------------------------

        const { error } = await db
            .from("transactions")
            .insert({
                user_id: user.id,
                date: date,
                type: type,
                category: category,
                description: content,
                amount: Number(amount)
            });


        // 저장 오류
        if (error) {

            alert(error.message);

            return;
        }


        // ----------------------------------------
        // 저장 성공 후 목록 다시 가져오기
        // ----------------------------------------

        await loadTransactions();


        // ----------------------------------------
        // 입력값 초기화
        // ----------------------------------------

        contentInput.value = "";

        amountInput.value = "";


        // 내용 입력창에 커서
        contentInput.focus();

    } catch (error) {

        // 예상하지 못한 오류
        alert(error.message);

    } finally {

        // ----------------------------------------
        // 버튼 원래 상태로 복구
        // ----------------------------------------

        addButton.disabled = false;

        addButton.textContent = "추가";

    }

});


// ========================================
// 거래 내역 표시
// ========================================

function displayTransactions() {

    // 기존 목록 삭제
    transactionList.innerHTML = "";


    // 내역이 없는 경우
    if (transactions.length === 0) {

        emptyMessage.textContent = "아직 내역이 없어요";

        emptyMessage.style.display = "block";

        updateSummary();

        return;
    }


    // 내역이 있으면 빈 메시지 숨김
    emptyMessage.style.display = "none";


    // 거래 내역 반복
    transactions.forEach(function(transaction, index) {

        const tr = document.createElement("tr");


        // 날짜
        const dateTd = document.createElement("td");

        dateTd.textContent = transaction.date;


        // 수입 / 지출
        const typeTd = document.createElement("td");

        typeTd.textContent = transaction.type;


        if (transaction.type === "수입") {

            typeTd.classList.add("income");

        } else {

            typeTd.classList.add("expense");

        }


        // 카테고리
        const categoryTd = document.createElement("td");

        let categoryEmoji = "📌";


        if (transaction.type === "수입") {

            const foundCategory =
                incomeCategories.find(function(category) {

                    return category.name === transaction.category;

                });


            if (foundCategory) {

                categoryEmoji = foundCategory.emoji;

            }

        } else {

            const foundCategory =
                expenseCategories.find(function(category) {

                    return category.name === transaction.category;

                });


            if (foundCategory) {

                categoryEmoji = foundCategory.emoji;

            }

        }


        categoryTd.textContent =
            `${categoryEmoji} ${transaction.category}`;


        // 내용
        const contentTd = document.createElement("td");

        contentTd.textContent = transaction.content;


        // 금액
        const amountTd = document.createElement("td");

        amountTd.textContent =
            `${transaction.amount.toLocaleString()}원`;


        if (transaction.type === "수입") {

            amountTd.classList.add("income");

        } else {

            amountTd.classList.add("expense");

        }


        // 삭제
        const deleteTd = document.createElement("td");

        const deleteButton = document.createElement("button");

        deleteButton.textContent = "삭제";

        deleteButton.classList.add("delete-button");


        // ========================================
        // 개별 삭제
        // ========================================

        deleteButton.addEventListener("click", async function() {

            // 해당 내역의 id
            const transactionId = transaction.id;


            // Supabase에서 id로 삭제
            const { error } = await db
                .from("transactions")
                .delete()
                .eq("id", transactionId);


            // 삭제 오류
            if (error) {

                alert(error.message);

                return;
            }


            // 삭제 성공 후 목록 다시 불러오기
            await loadTransactions();

        });


        deleteTd.appendChild(deleteButton);


        // 행에 추가
        tr.appendChild(dateTd);

        tr.appendChild(typeTd);

        tr.appendChild(categoryTd);

        tr.appendChild(contentTd);

        tr.appendChild(amountTd);

        tr.appendChild(deleteTd);


        // 목록에 추가
        transactionList.appendChild(tr);

    });


    // 요약 업데이트
    updateSummary();

}


// ========================================
// 전체 삭제
// ========================================

deleteAllButton.addEventListener("click", async function() {

    // 내역이 없는 경우
    if (transactions.length === 0) {

        return;
    }


    // 확인창
    const result = confirm(
        "모든 내역을 삭제하시겠어요?"
    );


    if (!result) {

        return;
    }


    // 현재 로그인한 사용자 가져오기
    const {
        data: {
            user
        }
    } = await db.auth.getUser();


    // 로그인 확인
    if (!user) {

        alert("로그인이 필요합니다.");

        return;
    }


    // 현재 로그인한 사용자의 내역만 삭제
    const { error } = await db
        .from("transactions")
        .delete()
        .eq("user_id", user.id);


    // 삭제 오류
    if (error) {

        alert(error.message);

        return;
    }


    // 삭제 성공 후 목록 다시 불러오기
    await loadTransactions();

});


// ========================================
// 화면의 거래 내역 비우기
// ========================================

function clearTransactions() {

    transactions = [];

    transactionList.innerHTML = "";

    emptyMessage.textContent = "아직 내역이 없어요";

    emptyMessage.style.display = "block";

    updateSummary();

}


// ========================================
// 총수입 / 총지출 / 잔액 계산
// ========================================

function updateSummary() {

    let income = 0;

    let expense = 0;


    transactions.forEach(function(transaction) {

        if (transaction.type === "수입") {

            income += transaction.amount;

        } else {

            expense += transaction.amount;

        }

    });


    const currentBalance = income - expense;


    // 화면 표시
    totalIncome.textContent =
        `${income.toLocaleString()}원`;

    totalExpense.textContent =
        `${expense.toLocaleString()}원`;

    balance.textContent =
        `${currentBalance.toLocaleString()}원`;


    // 잔액이 마이너스이면 경고
    if (currentBalance < 0) {

        warningMessage.style.display = "block";

    } else {

        warningMessage.style.display = "none";

    }

}


// 처음 화면에서 요약 표시
updateSummary();