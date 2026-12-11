
document.addEventListener("DOMContentLoaded", async () => {

    const subjectContent = document.getElementById("subject-content");
    const subjectTabs = document.querySelectorAll(".subject-tab");

    if (!subjectContent) return;

    let subjects;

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

    function renderSubject(key) {

        const subject = subjects[key];

        if (!subject) return;

        const documents = subject.documents.map(doc => `
            <div class="resource-item">
                <div class="resource-icon">📄</div>
                <div class="resource-info">
                    <strong>${doc.title}</strong>
                    <span>${doc.type} 문서</span>
                </div>
                ${doc.url
                    ? `<a class="resource-button" href="${doc.url}" download>다운로드</a>`
                    : `<span class="pending-label">등록 예정</span>`
                }
            </div>
        `).join("");

        const links = subject.links.map(link => `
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

        const cases = subject.cases.map((item, index) => `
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

                // 사진 출력 함수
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
                            <figcaption>${photo.title}</figcaption>
                        </figure>
                    `).join("")}
                   </div>`
                : `<div class="empty-state">
                       학생 산출물 및 수업 사진을 준비하고 있습니다.
                   </div>`;
        }

        // 정보 교과 활동별 사진 분류
        const photoGroups = [
            {
                id: "open-class",
                name: "공개수업",
                photos: subject.photos.filter(photo =>
                    photo.url.includes("/open-class/")
                )
            },
            {
                id: "hamster",
                name: "햄스터봇",
                photos: subject.photos.filter(photo =>
                    photo.url.includes("/hamster/")
                )
            },
            {
                id: "maqueen",
                name: "마퀸",
                photos: subject.photos.filter(photo =>
                    photo.url.includes("/maqueen/")
                )
            }
        ];

        // 정보 교과에만 하위 탭 적용
        const photos = key === "information"
            ? `
                <div class="activity-photo-tabs">
                    ${photoGroups.map((group, index) => `
                        <button
                            type="button"
                            class="activity-photo-tab ${index === 0 ? "active" : ""}"
                            data-photo-group="${group.id}">
                            ${group.name}
                            <span>${group.photos.length}장</span>
                        </button>
                    `).join("")}
                </div>

                <div id="information-photo-panel">
                    ${renderPhotos(photoGroups[0].photos)}
                </div>
            `
            : renderPhotos(subject.photos);

        subjectContent.innerHTML = `
            <article class="subject-overview">
                <p class="subject-meta">
                    ${subject.name}과 · ${subject.teacher} 선생님 · ${subject.grade}
                </p>

                <h2>${subject.title}</h2>
                <p class="subject-description">${subject.description}</p>

                <div class="tool-tags">
                    ${subject.tools.map(tool => `
                        <span>${tool}</span>
                    `).join("")}
                </div>
            </article>

            <section class="resource-section">
                <div class="resource-heading">
                    <span>01</span>
                    <h3>수업 지도안 및 학습자료</h3>
                </div>

                ${documents}
                ${links}

                ${cases ? `
                    <h4 class="sub-heading">세부 수업 사례</h4>
                    <div class="case-list">${cases}</div>
                ` : ""}
            </section>

            <section class="resource-section">
                <div class="resource-heading">
                    <span>02</span>
                    <h3>학생 산출물 및 수업 사진</h3>
                </div>

                                ${photos}
            </section>
        `;

        // 정보 교과 사진 하위 탭 전환
        if (key === "information") {

            const photoTabs =
                subjectContent.querySelectorAll(".activity-photo-tab");

            const photoPanel =
                document.getElementById("information-photo-panel");

            photoTabs.forEach(tab => {

                tab.addEventListener("click", () => {

                    photoTabs.forEach(item => {
                        item.classList.remove("active");
                    });

                    tab.classList.add("active");

                    const selectedGroup = photoGroups.find(group =>
                        group.id === tab.dataset.photoGroup
                    );

                    if (selectedGroup && photoPanel) {
                        photoPanel.innerHTML =
                            renderPhotos(selectedGroup.photos);
                    }

                });

            });

        }

    }

    subjectTabs.forEach(tab => {
        tab.addEventListener("click", () => {

            subjectTabs.forEach(item => {
                item.classList.remove("active");
            });

            tab.classList.add("active");

            renderSubject(tab.dataset.subject);
        });
    });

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

    renderClub("creative");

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
                잠시 후 다시 시도해 주세요.
            </div>
        `;

        console.error(error);
        return;
    }

    function renderCommunity(key) {

        const group = community[key];

        if (!group) return;

        const activities = group.activities.map((activity, index) => {

            // 활동 사진

            const photos = activity.photos.length

                ? `<div class="photo-grid">

                    ${activity.photos.map(photo => `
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
                       활동 사진을 준비하고 있습니다.
                   </div>`;

            // 관련 문서

            const documents = activity.documents.map(doc => `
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

            const links = activity.links.map(link => `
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

            // 활동별 출력

            return `
                <section class="resource-section">

                    <div class="resource-heading">

                        <span>
                            ${String(index + 1).padStart(2, "0")}
                        </span>

                        <h3>${activity.title}</h3>

                    </div>

                    ${activity.date
                        ? `<p class="activity-date">
                               ${activity.date}
                           </p>`
                        : ""
                    }

                    ${activity.description
                        ? `<p class="subject-description">
                               ${activity.description}
                           </p>`
                        : ""
                    }

                    <h4 class="sub-heading">
                        활동 모습
                    </h4>

                    ${photos}

                    <h4 class="sub-heading">
                        관련 교육자료
                    </h4>

                    ${documents || links
                        ? documents + links
                        : `<div class="empty-state">
                               관련 교육자료를 준비하고 있습니다.
                           </div>`
                    }

                </section>
            `;

        }).join("");

        communityContent.innerHTML = `

            <article class="subject-overview">

                <p class="subject-meta">
                    2026학년도 교육공동체 활동
                </p>

                <h2>${group.name}</h2>

                <p class="subject-description">
                    ${group.description}
                </p>

            </article>

            ${activities}
        `;
    }

    // 학부모 / 교원 탭 전환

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
// 기타 교육활동 페이지
// ========================================

document.addEventListener("DOMContentLoaded", async () => {

    const galleryContent =
        document.getElementById("gallery-content");

    if (!galleryContent) return;

    let gallery;

    try {

        const response = await fetch("data/gallery.json");

        if (!response.ok) {
            throw new Error("기타 교육활동 자료 불러오기 실패");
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

        // 사진 및 학생 작품

        const photos = section.photos.length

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

            : `<div class="empty-state">
                   관련 자료를 준비하고 있습니다.
               </div>`;

        // 외부 작품 및 활동 링크

        const links = section.links.map(link => `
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

        return `

            <section class="resource-section">

                <div class="resource-heading">

                    <span>
                        ${String(index + 1).padStart(2, "0")}
                    </span>

                    <h3>${section.title}</h3>

                </div>

                <p class="subject-description">
                    ${section.description}
                </p>

                ${photos}

                ${links}

            </section>
        `;

    }).join("");

    galleryContent.innerHTML = sections;

});
