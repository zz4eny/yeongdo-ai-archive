// ========================================
// 교과 수업 자료 페이지
// ========================================

document.addEventListener("DOMContentLoaded", async () => {

    const subjectContent = document.getElementById("subject-content");
    const subjectTabs = document.querySelectorAll("[data-subject]");

    if (!subjectContent) return;

    let subjects;

    let selectedTopic = "open-class";

    try {

        const response = await fetch("data/subjects.json");

        if (!response.ok) {
            throw new Error("자료 불러오기 실패");
        }

        subjects = await response.json();

    } catch (error) {

        subjectContent.innerHTML = `
            <div class="empty-state">
                자료를 불러오지 못했습니다.
                잠시 후 다시 시도해 주세요.
            </div>
        `;

        console.error(error);
        return;
    }

    // ========================================
    // 사진 출력
    // ========================================

    function renderPhotos(photoList) {

        return photoList.length
            ? `<div class="photo-grid">

                ${photoList.map(photo => `
                    <figure class="photo-card">

                        <a href="${photo.url}"
                           target="_blank"
                           rel="noopener noreferrer">

                            <img src="${photo.url}"
                                 alt="${photo.title}"
                                 loading="lazy">

                        </a>

                        <figcaption>
                            ${photo.title}
                        </figcaption>

                    </figure>
                `).join("")}

               </div>`

            : `<div class="empty-state">
                   학생 산출물 및 수업 사진을 준비하고 있습니다.
               </div>`;
    }

    // ========================================
    // 교과별 자료 출력
    // ========================================

    function renderSubject(key) {

        const subject = subjects[key];

        if (!subject) return;

        const isInformation = key === "information";

        // 정보 교과는 선택한 교육 주제의 자료 사용
        // 과학과 사회는 기존 자료 구조 그대로 사용

        const content = isInformation
            ? subject.topics[selectedTopic]
            : subject;

        if (!content) return;

        // ========================================
        // 정보 교과 세부 카테고리
        // ========================================

        const topicTabs = isInformation
            ? `
                <div class="activity-photo-tabs">

                    ${Object.entries(subject.topics).map(([id, topic]) => `

                        <button
                            type="button"
                            class="activity-photo-tab ${selectedTopic === id ? "active" : ""}"
                            data-topic="${id}"
                            aria-pressed="${selectedTopic === id}">

                            ${topic.name}

                        </button>

                    `).join("")}

                </div>
            `
            : "";

        // ========================================
        // 문서 자료
        // ========================================

        const documents = (content.documents || []).map(doc => `

            <div class="resource-item">

                <div class="resource-icon">📄</div>

                <div class="resource-info">
                    <strong>${doc.title}</strong>
                    <span>${doc.type} 문서</span>
                </div>

                ${doc.url
                    ? `<a class="resource-button"
                          href="${doc.url}"
                          download>
                          다운로드
                       </a>`
                    : `<span class="pending-label">
                           등록 예정
                       </span>`
                }

            </div>

        `).join("");

        // ========================================
        // 외부 학습자료 링크
        // ========================================

        const links = (content.links || []).map(link => `

            <div class="resource-item">

                <div class="resource-icon">🔗</div>

                <div class="resource-info">
                    <strong>${link.title}</strong>
                    <span>온라인 수업 자료</span>
                </div>

                <a class="resource-button"
                   href="${link.url}"
                   target="_blank"
                   rel="noopener noreferrer">

                    바로가기 ↗

                </a>

            </div>

        `).join("");

        // ========================================
        // 세부 수업 사례
        // ========================================

        const cases = (content.cases || []).map((item, index) => `

            <div class="case-item">

                <span class="case-number">
                    ${String(index + 1).padStart(2, "0")}
                </span>

                <div>
                    <h4>${item.title}</h4>
                    <p>${item.description}</p>
                </div>

            </div>

        `).join("");

        // ========================================
        // 수업 사진
        // ========================================

        const photos = renderPhotos(content.photos || []);

        // ========================================
        // 페이지 화면 출력
        // ========================================

        subjectContent.innerHTML = `

            ${topicTabs}

            <article class="subject-overview">

                <p class="subject-meta">
                    ${subject.name}과 · ${subject.teacher} 선생님
                    ${content.grade ? ` · ${content.grade}` : ""}
                </p>

                <h2>${content.title}</h2>

                <p class="subject-description">
                    ${content.description}
                </p>

                ${(content.tools || []).length ? `

                    <div class="tool-tags">

                        ${content.tools.map(tool => `
                            <span>${tool}</span>
                        `).join("")}

                    </div>

                ` : ""}

            </article>

            <section class="resource-section">

                <div class="resource-heading">
                    <span>01</span>
                    <h3>수업 지도안 및 학습자료</h3>
                </div>

                ${documents}

                ${links}

                ${cases ? `

                    <h4 class="sub-heading">
                        세부 수업 사례
                    </h4>

                    <div class="case-list">
                        ${cases}
                    </div>

                ` : ""}

                ${isInformation && !documents && !links && !cases
                    ? `<div class="empty-state">
                           수업 지도안 및 학습자료를 준비하고 있습니다.
                       </div>`
                    : ""
                }

            </section>

            <section class="resource-section">

                <div class="resource-heading">
                    <span>02</span>
                    <h3>학생 산출물 및 수업 사진</h3>
                </div>

                ${photos}

            </section>

        `;

        // ========================================
        // 정보 교과 세부 카테고리 전환
        // ========================================

        if (isInformation) {

            const informationTabs =
                subjectContent.querySelectorAll("[data-topic]");

            informationTabs.forEach(tab => {

                tab.addEventListener("click", () => {

                    selectedTopic = tab.dataset.topic;

                    renderSubject("information");

                });

            });

        }

    }

    // ========================================
    // 정보 / 과학 / 사회 탭 전환
    // ========================================

    subjectTabs.forEach(tab => {

        tab.addEventListener("click", () => {

            subjectTabs.forEach(item => {
                item.classList.remove("active");
            });

            tab.classList.add("active");

            renderSubject(tab.dataset.subject);

        });

    });

    // 기본 화면: 정보 - 공개 수업 자료

    renderSubject("information");

});
// ========================================
// 동아리 활동 페이지
// ========================================

document.addEventListener("DOMContentLoaded", async () => {

    const clubContent = document.getElementById("club-content");
    const clubTabs = document.querySelectorAll(".club-tab");

    if (!clubContent) return;

    let clubs;

    try {
        const response = await fetch("data/clubs.json");

        if (!response.ok) {
            throw new Error("동아리 자료 불러오기 실패");
        }

        clubs = await response.json();

    } catch (error) {

        clubContent.innerHTML = `
            <div class="empty-state">
                자료를 불러오지 못했습니다.
                잠시 후 다시 시도해 주세요.
            </div>
        `;

        console.error(error);
        return;
    }

    function renderClub(key) {

        const club = clubs[key];

        if (!club) return;

        // 문서 자료

        const documents = club.documents.map(doc => `
            <div class="resource-item">

                <div class="resource-icon">📄</div>

                <div class="resource-info">
                    <strong>${doc.title}</strong>
                    <span>${doc.type} 문서</span>
                </div>

                ${doc.url
                    ? `<a class="resource-button"
                          href="${doc.url}"
                          download>
                          다운로드
                       </a>`
                    : `<span class="pending-label">
                          등록 예정
                       </span>`
                }

            </div>
        `).join("");

        // 외부 링크

        const links = club.links.map(link => `
            <div class="resource-item">

                <div class="resource-icon">🔗</div>

                <div class="resource-info">
                    <strong>${link.title}</strong>
                    <span>온라인 활동 자료</span>
                </div>

                <a class="resource-button"
                   href="${link.url}"
                   target="_blank"
                   rel="noopener noreferrer">
                    바로가기 ↗
                </a>

            </div>
        `).join("");

        // 활동 사진

        const photos = club.photos.length
            ? `<div class="photo-grid">

                ${club.photos.map(photo => `
                    <figure class="photo-card">

                        <a href="${photo.url}"
                           target="_blank"
                           rel="noopener noreferrer">

                            <img src="${photo.url}"
                                 alt="${photo.title}"
                                 loading="lazy">

                        </a>

                        <figcaption>
                            ${photo.title}
                        </figcaption>

                    </figure>
                `).join("")}

               </div>`

            : `<div class="empty-state">
                    학생 활동 사진 및 산출물을 준비하고 있습니다.
               </div>`;

        // 페이지 출력

        clubContent.innerHTML = `

            <article class="subject-overview">

                <p class="subject-meta">
                    2026학년도 동아리 교육활동
                </p>

                <h2>${club.name}</h2>

                <p class="subject-description">
                    ${club.description}
                </p>

            </article>

            <section class="resource-section">

                <div class="resource-heading">
                    <span>01</span>
                    <h3>활동 일지 및 교육자료</h3>
                </div>

                ${documents || links
                    ? documents + links
                    : `<div class="empty-state">
                           동아리 활동 일지 및 교육자료를 준비하고 있습니다.
                       </div>`
                }

            </section>

            <section class="resource-section">

                <div class="resource-heading">
                    <span>02</span>
                    <h3>학생 활동 및 산출물</h3>
                </div>

                ${photos}

            </section>
        `;
    }

    // 동아리 탭 전환

    clubTabs.forEach(tab => {

        tab.addEventListener("click", () => {

            clubTabs.forEach(item => {
                item.classList.remove("active");
            });

            tab.classList.add("active");

            renderClub(tab.dataset.club);

        });

    });

    renderClub("autonomous");

});
// ========================================
// 교육공동체 활동 페이지
// ========================================

document.addEventListener("DOMContentLoaded", async () => {

    const communityContent =
        document.getElementById("community-content");

    const communityTabs =
        document.querySelectorAll(".community-tab");

    if (!communityContent) return;

    let community;

    try {
        const response = await fetch("data/community.json");

        if (!response.ok) {
            throw new Error("교육공동체 자료 불러오기 실패");
        }

        community = await response.json();

    } catch (error) {

        communityContent.innerHTML = `
            <div class="empty-state">
                자료를 불러오지 못했습니다.
            </div>
        `;

        console.error(error);
        return;
    }

    function renderCommunity(key) {

        const group = community[key];

        if (!group) return;

        // 문서 자료

        const documents = (group.documents || []).map(doc => `
            <div class="resource-item">

                <div class="resource-icon">📄</div>

                <div class="resource-info">
                    <strong>${doc.title}</strong>
                    <span>${doc.type} 문서</span>
                </div>

                ${doc.url
                    ? `<a class="resource-button"
                          href="${doc.url}"
                          download>
                          다운로드
                       </a>`
                    : `<span class="pending-label">
                           등록 예정
                       </span>`
                }

            </div>
        `).join("");

        // 외부 자료 링크

        const links = (group.links || []).map(link => `
            <div class="resource-item">

                <div class="resource-icon">🔗</div>

                <div class="resource-info">
                    <strong>${link.title}</strong>
                    <span>온라인 교육자료</span>
                </div>

                <a class="resource-button"
                   href="${link.url}"
                   target="_blank"
                   rel="noopener noreferrer">
                    바로가기 ↗
                </a>

            </div>
        `).join("");

        // 활동 사진

        const photos = (group.photos || []).length
            ? `<div class="photo-grid">

                ${group.photos.map(photo => `
                    <figure class="photo-card">

                        <a href="${photo.url}"
                           target="_blank"
                           rel="noopener noreferrer">

                            <img src="${photo.url}"
                                 alt="${photo.title}"
                                 loading="lazy">

                        </a>

                        <figcaption>
                            ${photo.title}
                        </figcaption>

                    </figure>
                `).join("")}

               </div>`

            : `<div class="empty-state">
                   사진을 준비하고 있습니다.
               </div>`;

        // 페이지 출력

        communityContent.innerHTML = `

            <section class="resource-section">

                <div class="resource-heading">
                    <span>01</span>
                    <h3>${key === "parents"
                        ? "학부모 활동 자료"
                        : "융합 연구자료"}</h3>
                </div>

                ${documents || links
                    ? documents + links
                    : `<div class="empty-state">
                           자료를 준비하고 있습니다.
                       </div>`
                }

            </section>

            <section class="resource-section">

                <div class="resource-heading">
                    <span>02</span>
                    <h3>${key === "parents"
                        ? "학부모 활동 사진"
                        : "활동 사진"}</h3>
                </div>

                ${photos}

            </section>

        `;
    }

    // 학부모 활동 / 융합 연구자료 전환

    communityTabs.forEach(tab => {

        tab.addEventListener("click", () => {

            communityTabs.forEach(item => {
                item.classList.remove("active");
            });

            tab.classList.add("active");

            renderCommunity(tab.dataset.community);

        });

    });

    renderCommunity("parents");

});
// ========================================
// 기타 교육활동 및 방과후 페이지
// ========================================

document.addEventListener("DOMContentLoaded", async () => {

    const galleryContent =
        document.getElementById("gallery-content") ||
        document.getElementById("after-school-content");

    if (!galleryContent) return;

    let gallery;

    try {

        const dataPath = galleryContent.id === "after-school-content"
            ? "data/after-school.json"
            : "data/gallery.json";

        const response = await fetch(dataPath);

        if (!response.ok) {
            throw new Error("교육활동 자료 불러오기 실패");
        }

        gallery = await response.json();

    } catch (error) {

        galleryContent.innerHTML = `
            <div class="empty-state">
                자료를 불러오지 못했습니다.
                잠시 후 다시 시도해 주세요.
            </div>
        `;

        console.error(error);
        return;
    }

    const sections = gallery.sections.map((section, index) => {

        // 문서 자료

        const documents = (section.documents || []).map(doc => `
            <div class="resource-item">

                <div class="resource-icon">📄</div>

                <div class="resource-info">
                    <strong>${doc.title}</strong>
                    <span>${doc.type} 문서</span>
                </div>

                ${doc.url
                    ? `<a class="resource-button"
                          href="${doc.url}"
                          download>
                          다운로드
                       </a>`
                    : `<span class="pending-label">
                           등록 예정
                       </span>`
                }

            </div>
        `).join("");

        // 사진 및 학생 작품

        const photos = (section.photos || []).length

            ? `<div class="photo-grid">

                ${section.photos.map(photo => `
                    <figure class="photo-card">

                        <a href="${photo.url}"
                           target="_blank"
                           rel="noopener noreferrer">

                            <img src="${photo.url}"
                                 alt="${photo.title}"
                                 loading="lazy">

                        </a>

                        <figcaption>

                            <strong>${photo.title}</strong>

                            ${photo.description
                                ? `<p class="photo-description">
                                       ${photo.description}
                                   </p>`
                                : ""
                            }

                        </figcaption>

                    </figure>
                `).join("")}

               </div>`

            : "";

        // 외부 활동 링크

        const links = (section.links || []).map(link => `
            <div class="resource-item">

                <div class="resource-icon">🔗</div>

                <div class="resource-info">
                    <strong>${link.title}</strong>
                    <span>온라인 교육활동 자료</span>
                </div>

                <a class="resource-button"
                   href="${link.url}"
                   target="_blank"
                   rel="noopener noreferrer">
                    바로가기 ↗
                </a>

            </div>
        `).join("");

        // 페이지 출력

        return `

            <section class="resource-section">

                <div class="resource-heading">

                    <span>
                        ${String(index + 1).padStart(2, "0")}
                    </span>

                    <h3>${section.title}</h3>

                </div>

                ${section.description
                    ? `<p class="subject-description">
                           ${section.description}
                       </p>`
                    : ""
                }

                ${documents}

                ${photos}

                ${links}

                ${!documents && !photos && !links
                    ? `<div class="empty-state">
                           관련 자료를 준비하고 있습니다.
                       </div>`
                    : ""
                }

            </section>
        `;

    }).join("");

    galleryContent.innerHTML = sections;

});