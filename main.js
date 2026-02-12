const input = document.getElementById('todo-input');    // 할일 입력창
const addBtn = document.getElementById('add-btn');      // 할일 추가 버튼
const list = document.getElementById('todo-list');      // 할일 목록
const tabs = document.querySelectorAll('.tab');         // 상단 탭들
const underline = document.querySelector('.underline'); // 상단 탭 밑줄

let todos = [];           // 할일 목록 데이터
let filter = 'all';       // 현재 필터 상태

// 할일 추가하기
addBtn.addEventListener('click', addTodo);  // 버튼 클릭 시 할일 추가
input.addEventListener("keydown", function (e) {    // 엔터키로 할일 추가
  if (e.key === "Enter") {                         
    addTodo();                                      // 할일 추가 함수 호출
  }
});

function addTodo() {                        // 할일 추가 함수
    const text = input.value.trim();        // 입력값에서 앞뒤 공백 제거
    if(!text) return;                       // 빈 문자열이면 함수 종료

    todos.push({                            // 할일 목록에 새 할일 추가
        id: Date.now(),                     // 고유 ID 생성
        text,                               // 할일 텍스트
        completed: false,                   // 완료 여부 초기값 false
    });

    input.value = '';                       // 할일 추가 후 입력창 초기화
    renderTodos();                          // 할일 목록 렌더링
}




// 할일 렌더링
function renderTodos() {                    // 할일 목록 렌더링 함수
    list.innerHTML = '';                    // 기존 목록 초기화

    const filtered = todos.filter(todo => {                 // 필터링된 할일 목록 생성
        if(filter === "active") return !todo.completed;     // 활성화된 할일만 반환
        if(filter === "completed") return todo.completed;   // 완료된 할일만 반환
        return true;                                        // 전체 할일 반환
    });
    filtered.forEach(todo => {                              // 필터링된 할일 목록 순회
        const li = document.createElement('li');            // 새로운 리스트 아이템 생성
        li.className = `todo-item ${todo.completed ? 'completed' : ''}`;  // 완료 여부에 따른 클래스 설정
        li.dataset.id = todo.id;                                 // 데이터 속성에 ID 설정

        li.innerHTML = `
        <span class="drag-handle">☰</span>
        <span class="todo-text">${todo.text}</span>
            <div class="todo-actions">
                <button onclick="toggleTodo(${todo.id})">✔️</button>
                <button onclick="deleteTodo(${todo.id})">🗑️</button>
            </div>
        `;    // 리스트 아이템 내부 HTML 설정
        list.appendChild(li);                        // 리스트에 아이템 추가
    });

    enableDragAndDrop();                       // 드래그 앤 드롭 기능 활성화
}


// 할일 완료 토글하기
function toggleTodo(id) {                   // 할일 완료 여부 토글 함수
    todos = todos.map(todo =>               // 해당 ID의 할일 완료 여부 토글
        todo.id === id ? {...todo, completed: !todo.completed} : todo   // 나머지 할일은 그대로 유지
    );
    renderTodos(); 
}

// 할일 삭제하기
function deleteTodo(id) {                  // 할일 삭제 함수
    todos = todos.filter(todo => todo.id !== id);   // 해당 ID의 할일 삭제
    renderTodos();
}

// 탭 클릭 이벤트
tabs.forEach((tab, index) => {             // 각 탭에 클릭 이벤트 리스너 추가
    tab.addEventListener('click', () => {
        document.querySelector('.tab.active').classList.remove('active');  // 기존 활성 탭에서 active 클래스 제거
        tab.classList.add('active');                                       // 클릭된 탭에 active 클래스 추가

        filter = tab.dataset.filter;                                       // 필터 상태 업데이트
        underline.style.transform = `translateX(${index * 100}%)`;         // 밑줄 위치 이동
        renderTodos();
    });
});

// 할일 우선순위 정렬 (드래그 앤 드롭)

function enableDragAndDrop() { // 드래그 앤 드롭 기능 활성화 함수
  const tasks = document.querySelectorAll("#todo-list .todo-item");   // 모든 할일 아이템 선택

  tasks.forEach(task => {                  // 각 할일 아이템에 대해
    const handle = task.querySelector(".drag-handle");    

    // 핸들에서만 드래그 시작 허용
   

    task.addEventListener("dragstart", () => {    
      task.classList.add("dragging");
    });

    task.addEventListener("dragend", () => {  
      task.classList.remove("dragging");
      updateTaskOrder();             // 드래그 종료 시 순서 업데이트
    });
  });

 list.addEventListener("dragover", e => {    
  e.preventDefault();               // 기본 동작 방지
  const dragging = document.querySelector(".dragging");  // 현재 드래그 중인 요소 선택
  if (!dragging) return;   // dragging 없으면 종료

  const afterElement = getDragAfterElement(list, e.clientY);  // 드래그 위치에 따른 요소 찾기
  if (!afterElement) {               // 마지막에 놓는 경우
    list.appendChild(dragging);   
  } else {                         // 중간에 놓는 경우
    list.insertBefore(dragging, afterElement);    
  }
});

function getDragAfterElement(container, y) {  // 드래그 위치에 따른 요소 찾기 함수
  const draggableElements = [...container.querySelectorAll(".todo-item:not(.dragging)")];   // 드래그 중이지 않은 요소들 선택
  return draggableElements.reduce((closest, child) => {
    const box = child.getBoundingClientRect();  // 요소의 경계 정보 가져오기
    const offset = y - box.top - box.height / 2;          // 요소 중앙과의 거리 계산
    if (offset < 0 && offset > closest.offset) {          // 가장 가까운 요소 업데이트
      return { offset: offset, element: child };            
    } else {          
      return closest;                 
    }
  }, { offset: Number.NEGATIVE_INFINITY }).element; // 가장 가까운 요소 반환  
}


}
