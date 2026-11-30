// 입력 요소 가져오기
const dateInput = document.getElementById("date");
const typeInput = document.getElementById("type");
const categoryInput = document.getElementById("category");
const contentInput = document.getElementById("content");
const amountInput = document.getElementById("amount");

const addButton = document.getElementById("addButton");
const transactionList = document.getElementById("transactionList");


// 요약 영역 가져오기
const totalIncome = document.getElementById("totalIncome");
const totalExpense = document.getElementById("totalExpense");
const balance = document.getElementById("balance");
const warningMessage = document.getElementById("warningMessage");


// 전체 삭제 버튼
const deleteAllButton =
    document.getElementById("deleteAllButton");


// 수입 카테고리
const incomeCategories = [
    { name: "월급", emoji: "💰" },
    { name: "용돈", emoji: "🤑" },
    { name: "기타", emoji: "📌" }
];


// 지출 카테고리
const expenseCategories = [
    { name: "식비", emoji: "🍚" },
    { name: "교통", emoji: "🚌" },
    { name: "쇼핑", emoji: "🛍️" },
    { name: "생활", emoji: "🏠" },
    { name: "기타", emoji: "📌" }
];


// 오늘 날짜 자동 입력
const today = new Date();

const year = today.getFullYear();
const month = String(today.getMonth() + 1).padStart(2, "0");
const day = String(today.getDate()).padStart(2, "0");

dateInput.value = `${year}-${month}-${day}`;


// 구분에 따라 카테고리 변경
function updateCategories() {

    const categories =
        typeInput.value === "income"
            ? incomeCategories
            : expenseCategories;

    categoryInput.innerHTML = "";

    categories.forEach(function(category) {

        const option = document.createElement("option");

        option.value = category.name;
        option.textContent =
            `${category.emoji} ${category.name}`;

        categoryInput.appendChild(option);
    });
}


// 처음 카테고리 표시
updateCategories();


// 수입 / 지출 변경 시 카테고리 변경
typeInput.addEventListener("change", function() {
    updateCategories();
});


// 처음에는 "아직 내역이 없어요" 표시
showEmptyMessage();


// 처음에는 요약 금액 0원
updateSummary();


// 내용 입력칸에 커서
contentInput.focus();


// 추가 버튼 클릭
addButton.addEventListener("click", function() {

    const date = dateInput.value;
    const type = typeInput.value;
    const category = categoryInput.value;
    const content = contentInput.value;
    const amount = amountInput.value;


    // 하나라도 비어 있으면 추가하지 않음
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


    // 내역 없음 메시지 삭제
    const emptyMessage =
        document.querySelector(".empty-message");

    if (emptyMessage) {
        emptyMessage.remove();
    }


    // 표가 없으면 표 만들기
    let table =
        document.querySelector(".transaction-table");

    if (!table) {

        table = document.createElement("table");

        table.className = "transaction-table";

        table.innerHTML = `
            <thead>
                <tr>
                    <th>날짜</th>
                    <th>구분</th>
                    <th>카테고리</th>
                    <th>내용</th>
                    <th>금액</th>
                    <th>삭제</th>
                </tr>
            </thead>
            <tbody></tbody>
        `;

        transactionList.appendChild(table);
    }


    // tbody 가져오기
    const tbody = table.querySelector("tbody");


    // 새로운 행 만들기
    const row = document.createElement("tr");


    // 수입 / 지출 텍스트
    const typeText =
        type === "income" ? "수입" : "지출";


    // 선택한 카테고리 찾기
    const categories =
        type === "income"
            ? incomeCategories
            : expenseCategories;

    const selectedCategory =
        categories.find(function(categoryItem) {
            return categoryItem.name === category;
        });


    // 카테고리 이모지
    const categoryText =
        `${selectedCategory.emoji} ${selectedCategory.name}`;


    // 금액에 쉼표와 원 표시
    const formattedAmount =
        Number(amount).toLocaleString() + "원";


    // 수입은 파란색, 지출은 빨간색
    const amountClass = type;


    row.innerHTML = `
        <td>${date}</td>
        <td>${typeText}</td>
        <td>${categoryText}</td>
        <td>${content}</td>
        <td class="${amountClass}">
            ${formattedAmount}
        </td>
        <td>
            <button class="delete-button">삭제</button>
        </td>
    `;


    // 삭제 버튼
    const deleteButton =
        row.querySelector(".delete-button");

    deleteButton.addEventListener("click", function() {

        row.remove();

        // 총수입 / 총지출 / 잔액 다시 계산
        updateSummary();


        // 모든 내역을 삭제했다면
        if (tbody.children.length === 0) {

            table.remove();

            showEmptyMessage();

            deleteAllButton.style.display = "none";
        }
    });


    // 최신 날짜가 위로 오도록 정렬
    const rows =
        Array.from(tbody.querySelectorAll("tr"));

    let inserted = false;

    for (const existingRow of rows) {

        const existingDate =
            existingRow.cells[0].textContent;

        if (date > existingDate) {

            tbody.insertBefore(row, existingRow);

            inserted = true;

            break;
        }
    }


    // 가장 오래된 내역이면 맨 아래
    if (!inserted) {
        tbody.appendChild(row);
    }


    // 전체 삭제 버튼 표시
    deleteAllButton.style.display = "block";


    // 총수입 / 총지출 / 잔액 계산
    updateSummary();


    // 내용과 금액 초기화
    contentInput.value = "";
    amountInput.value = "";


    // 내용 입력칸으로 커서 이동
    contentInput.focus();

});


// 전체 삭제 버튼 클릭
deleteAllButton.addEventListener("click", function() {

    const table =
        document.querySelector(".transaction-table");

    if (!table) {
        return;
    }


    // 전체 내역 삭제
    table.remove();


    // "아직 내역이 없어요" 표시
    showEmptyMessage();


    // 전체 삭제 버튼 숨기기
    deleteAllButton.style.display = "none";


    // 총수입 / 총지출 / 잔액 초기화
    updateSummary();

});


// 총수입 / 총지출 / 잔액 계산
function updateSummary() {

    let income = 0;
    let expense = 0;

    const rows =
        document.querySelectorAll(
            ".transaction-table tbody tr"
        );

    rows.forEach(function(row) {

        const type = row.cells[1].textContent;
        const amountText = row.cells[4].textContent;

        const amount =
            Number(
                amountText
                    .replace(/,/g, "")
                    .replace("원", "")
            );


        if (type === "수입") {
            income += amount;
        } else if (type === "지출") {
            expense += amount;
        }
    });


    // 잔액 계산
    const currentBalance = income - expense;


    // 화면에 표시
    totalIncome.textContent =
        income.toLocaleString() + "원";

    totalExpense.textContent =
        expense.toLocaleString() + "원";

    balance.textContent =
        currentBalance.toLocaleString() + "원";


    // 잔액이 마이너스이면 경고 메시지 표시
    if (currentBalance < 0) {
        warningMessage.style.display = "block";
    } else {
        warningMessage.style.display = "none";
    }
}


// 내역이 없을 때 메시지
function showEmptyMessage() {

    transactionList.innerHTML = `
        <div class="empty-message">
            아직 내역이 없어요
        </div>
    `;

}