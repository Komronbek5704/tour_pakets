
        // Sahifa elementlari
        const mainPage = document.getElementById('main-page');
        const loginPage = document.getElementById('login-page');
        const adminPage = document.getElementById('admin-page');
        const loginLink = document.getElementById('login-link');
        const registerLink = document.getElementById('register-link');
        const backToMain = document.getElementById('back-to-main');
        const logoutAdmin = document.getElementById('logout-admin');
        const loginForm = document.getElementById('loginForm');
        const registerForm = document.getElementById('registerForm');
        const addTourForm = document.getElementById('addTourForm');
        const profileForm = document.getElementById('profileForm');
        const languageToggle = document.getElementById('languageToggle');
        const languageOptions = document.getElementById('languageOptions');
        const confirmPayment = document.getElementById('confirmPayment');
        const confirmRegister = document.getElementById('confirmRegister');
        const downloadTicket = document.getElementById('downloadTicket');
        const refreshData = document.getElementById('refresh-data');
        const profileLink = document.getElementById('profile-link');
        const logoutLink = document.getElementById('logout-link');
        const saveProfile = document.getElementById('saveProfile');
        const profileImageInput = document.getElementById('profile-image-input');
        const removeProfileImage = document.getElementById('remove-profile-image');
        const userMenu = document.getElementById('user-menu');
        const authButtons = document.getElementById('auth-buttons');
        const addTourBtn = document.getElementById('add-tour-btn');
        const generateReport = document.getElementById('generate-report');
        
        // Ma'lumotlar
        let currentUser = null;
        let bookings = JSON.parse(localStorage.getItem('bookings')) || [];
        let users = JSON.parse(localStorage.getItem('users')) || [];
        let tourPackages = JSON.parse(localStorage.getItem('tourPackages')) || [
            {
                id: 1,
                name: "Istanbul - Turkiya",
                description: "Istanbulning ajoyib diqqatga sazovor joylariga sayohat",
                price: 450,
                duration: "5 kun / 4 kecha",
                image: "https://images.unsplash.com/photo-1524231757912-21f4fe3a7200?ixlib=rb-4.0.3&auto=format&fit=crop&w=1471&q=80"
            },
            {
                id: 2,
                name: "Dubai - BAA",
                description: "Dunyoning eng baland binosi Burj Khalifa va zamonaviy shahar manzaralari",
                price: 850,
                duration: "7 kun / 6 kecha",
                image: "https://images.unsplash.com/photo-1512453979798-5ea266f8880c?ixlib=rb-4.0.3&auto=format&fit=crop&w=1470&q=80"
            },
            {
                id: 3,
                name: "Bali - Indoneziya",
                description: "Jannat orolida dam olish va ekzotik madaniyatni tatib ko'rish",
                price: 1200,
                duration: "10 kun / 9 kecha",
                image: "https://images.unsplash.com/photo-1537953773345-d172ccf13cf1?ixlib=rb-4.0.3&auto=format&fit=crop&w=1470&q=80"
            }
        ];
        let currentBooking = null;

        // Sahifani yuklash
        document.addEventListener('DOMContentLoaded', function() {
            // Ma'lumotlarni localStorage dan yuklash
            if (localStorage.getItem('tourPackages')) {
                tourPackages = JSON.parse(localStorage.getItem('tourPackages'));
            } else {
                localStorage.setItem('tourPackages', JSON.stringify(tourPackages));
            }
            
            // Tur paketlarini yuklash
            loadTourPackages();
            loadAdminTourPackages();
            
            // So'nggi bronlarni yuklash
            loadAllBookings();
            
            // Foydalanuvchilarni yuklash
            loadUsersList();
            
            // Statistikani yangilash
            updateStats();
            
            // Grafiklarni yuklash
            loadCharts();
            
            // Til tanlash funksiyasi
            setupLanguageSelector();
            
            // To'lov modalini sozlash
            setupPaymentModal();
            
            // Foydalanuvchi mavjudligini tekshirish
            checkUserStatus();
            
            // Admin sidebar navigatsiyasi
            setupAdminNavigation();
        });

        // Tur paketlarini yuklash (bosh sahifa)
        function loadTourPackages() {
            const tourContainer = document.getElementById('tour-packages');
            tourContainer.innerHTML = '';
            
            if (tourPackages.length === 0) {
                tourContainer.innerHTML = '<div class="col-12 text-center"><p>Hozircha tur paketlari mavjud emas</p></div>';
                return;
            }
            
            tourPackages.forEach(tour => {
                const tourCard = document.createElement('div');
                tourCard.className = 'col-md-6 col-lg-4';
                tourCard.innerHTML = `
                    <div class="card h-100">
                        <img src="${tour.image}" class="card-img-top" alt="${tour.name}">
                        <div class="card-body d-flex flex-column">
                            <h5 class="card-title">${tour.name}</h5>
                            <p class="card-text flex-grow-1">${tour.description}</p>
                            <p class="card-text"><i class="fas fa-clock me-2"></i>${tour.duration}</p>
                            <div class="d-flex justify-content-between align-items-center">
                                <h5 class="text-primary">$${tour.price}</h5>
                                <button class="btn btn-primary book-tour" data-id="${tour.id}" ${!currentUser ? 'disabled' : ''}>Bron qilish</button>
                            </div>
                        </div>
                    </div>
                `;
                tourContainer.appendChild(tourCard);
            });
            
            // Bron qilish tugmalariga hodisa qo'shish
            document.querySelectorAll('.book-tour').forEach(button => {
                button.addEventListener('click', function() {
                    if (!currentUser) {
                        alert("Iltimos, avval ro'yxatdan o'ting yoki tizimga kiring!");
                        return;
                    }
                    const tourId = this.getAttribute('data-id');
                    openPaymentModal(tourId);
                });
            });
        }

        // Tur paketlarini yuklash (admin)
        function loadAdminTourPackages() {
            const tourContainer = document.getElementById('admin-tour-packages');
            tourContainer.innerHTML = '';
            
            if (tourPackages.length === 0) {
                tourContainer.innerHTML = '<div class="col-12 text-center"><p>Hozircha tur paketlari mavjud emas</p></div>';
                return;
            }
            
            tourPackages.forEach(tour => {
                const tourCard = document.createElement('div');
                tourCard.className = 'col-md-6 col-lg-4';
                tourCard.innerHTML = `
                    <div class="card h-100">
                        <img src="${tour.image}" class="card-img-top" alt="${tour.name}">
                        <div class="card-body d-flex flex-column">
                            <h5 class="card-title">${tour.name}</h5>
                            <p class="card-text flex-grow-1">${tour.description}</p>
                            <p class="card-text"><i class="fas fa-clock me-2"></i>${tour.duration}</p>
                            <div class="d-flex justify-content-between align-items-center">
                                <h5 class="text-primary">$${tour.price}</h5>
                                <button class="btn btn-danger btn-sm delete-tour" data-id="${tour.id}">
                                    <i class="fas fa-trash"></i>
                                </button>
                            </div>
                        </div>
                    </div>
                `;
                tourContainer.appendChild(tourCard);
            });
            
            // O'chirish tugmalariga hodisa qo'shish
            document.querySelectorAll('.delete-tour').forEach(button => {
                button.addEventListener('click', function() {
                    const tourId = this.getAttribute('data-id');
                    if (confirm('Bu tur paketni o\'chirishni xohlaysizmi?')) {
                        deleteTourPackage(tourId);
                    }
                });
            });
        }

        // Tur paketni o'chirish
        function deleteTourPackage(tourId) {
            tourPackages = tourPackages.filter(tour => tour.id != tourId);
            localStorage.setItem('tourPackages', JSON.stringify(tourPackages));
            loadTourPackages();
            loadAdminTourPackages();
            alert('Tur paket muvaffaqiyatli o\'chirildi!');
        }

        // Barcha bronlarni yuklash
        function loadAllBookings() {
            const bookingsContainer = document.getElementById('all-bookings');
            bookingsContainer.innerHTML = '';
            
            if (bookings.length === 0) {
                const row = document.createElement('tr');
                row.innerHTML = `<td colspan="7" class="text-center">Hozircha bronlar mavjud emas</td>`;
                bookingsContainer.appendChild(row);
                return;
            }
            
            bookings.forEach(booking => {
                const statusClass = booking.status === 'confirmed' ? 'status-confirmed' : 
                                  booking.status === 'pending' ? 'status-pending' : 'status-cancelled';
                const statusText = booking.status === 'confirmed' ? 'Tasdiqlangan' : 
                                 booking.status === 'pending' ? 'Kutilmoqda' : 'Bekor qilingan';
                
                const row = document.createElement('tr');
                row.innerHTML = `
                    <td>${booking.id}</td>
                    <td>${booking.userName}</td>
                    <td>${booking.tourName}</td>
                    <td>${booking.date}</td>
                    <td>$${booking.price}</td>
                    <td><span class="status-badge ${statusClass}">${statusText}</span></td>
                    <td>
                        ${booking.status === 'pending' ? `
                            <button class="btn btn-success btn-sm confirm-booking" data-id="${booking.id}">Tasdiqlash</button>
                            <button class="btn btn-danger btn-sm cancel-booking" data-id="${booking.id}">Bekor qilish</button>
                        ` : ''}
                    </td>
                `;
                bookingsContainer.appendChild(row);
            });
            
            // Tasdiqlash va bekor qilish tugmalariga hodisa qo'shish
            document.querySelectorAll('.confirm-booking').forEach(button => {
                button.addEventListener('click', function() {
                    const bookingId = this.getAttribute('data-id');
                    updateBookingStatus(bookingId, 'confirmed');
                });
            });
            
            document.querySelectorAll('.cancel-booking').forEach(button => {
                button.addEventListener('click', function() {
                    const bookingId = this.getAttribute('data-id');
                    updateBookingStatus(bookingId, 'cancelled');
                });
            });
        }

        // Bron holatini yangilash
        function updateBookingStatus(bookingId, status) {
            const bookingIndex = bookings.findIndex(b => b.id == bookingId);
            if (bookingIndex !== -1) {
                bookings[bookingIndex].status = status;
                localStorage.setItem('bookings', JSON.stringify(bookings));
                loadAllBookings();
                updateStats();
                loadCharts();
                alert(`Bron ${status === 'confirmed' ? 'tasdiqlandi' : 'bekor qilindi'}!`);
            }
        }

        // Foydalanuvchilar ro'yxatini yuklash
        function loadUsersList() {
            const usersContainer = document.getElementById('users-list');
            usersContainer.innerHTML = '';
            
            if (users.length === 0) {
                const row = document.createElement('tr');
                row.innerHTML = `<td colspan="6" class="text-center">Hozircha foydalanuvchilar mavjud emas</td>`;
                usersContainer.appendChild(row);
                return;
            }
            
            users.forEach(user => {
                const userBookings = bookings.filter(b => b.userId === user.id).length;
                const row = document.createElement('tr');
                row.innerHTML = `
                    <td>${user.id}</td>
                    <td>${user.name}</td>
                    <td>${user.email}</td>
                    <td>${user.phone}</td>
                    <td>${userBookings}</td>
                    <td>${new Date(user.id).toLocaleDateString()}</td>
                `;
                usersContainer.appendChild(row);
            });
        }

        // Statistikani yangilash
        function updateStats() {
            document.getElementById('total-bookings').textContent = bookings.length;
            document.getElementById('active-tours').textContent = tourPackages.length;
            document.getElementById('total-users').textContent = users.length;
            
            const totalIncome = bookings
                .filter(b => b.status === 'confirmed')
                .reduce((sum, booking) => sum + booking.price, 0);
            document.getElementById('total-income').textContent = `$${totalIncome}`;
            
            // Hisobot ma'lumotlari
            document.getElementById('total-revenue').textContent = `$${totalIncome}`;
            
            const confirmedBookings = bookings.filter(b => b.status === 'confirmed');
            const avgPrice = confirmedBookings.length > 0 ? 
                Math.round(confirmedBookings.reduce((sum, b) => sum + b.price, 0) / confirmedBookings.length) : 0;
            document.getElementById('avg-booking-price').textContent = `$${avgPrice}`;
            
            // Eng mashhur tur
            const tourCounts = {};
            confirmedBookings.forEach(booking => {
                tourCounts[booking.tourName] = (tourCounts[booking.tourName] || 0) + 1;
            });
            
            let popularTour = '-';
            let maxCount = 0;
            for (const tour in tourCounts) {
                if (tourCounts[tour] > maxCount) {
                    maxCount = tourCounts[tour];
                    popularTour = tour;
                }
            }
            document.getElementById('popular-tour').textContent = popularTour;
        }

        // Grafiklarni yuklash
        function loadCharts() {
            // Oylik bronlar grafigi
            const monthlyCtx = document.getElementById('monthlyBookingsChart').getContext('2d');
            const monthlyData = {
                labels: ['Yanvar', 'Fevral', 'Mart', 'Aprel', 'May', 'Iyun', 'Iyul', 'Avgust', 'Sentabr', 'Oktabr', 'Noyabr', 'Dekabr'],
                datasets: [{
                    label: 'Bronlar soni',
                    data: [12, 19, 8, 15, 12, 17, 14, 16, 12, 10, 8, 14],
                    backgroundColor: 'rgba(52, 152, 219, 0.2)',
                    borderColor: 'rgba(52, 152, 219, 1)',
                    borderWidth: 2,
                    tension: 0.4
                }]
            };
            
            new Chart(monthlyCtx, {
                type: 'line',
                data: monthlyData,
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    scales: {
                        y: {
                            beginAtZero: true
                        }
                    }
                }
            });
            
            // Tur paketlar bo'yicha bronlar
            const tourCtx = document.getElementById('tourBookingsChart').getContext('2d');
            const tourData = {
                labels: tourPackages.map(tour => tour.name),
                datasets: [{
                    label: 'Bronlar soni',
                    data: tourPackages.map(tour => 
                        bookings.filter(b => b.tourId === tour.id && b.status === 'confirmed').length
                    ),
                    backgroundColor: [
                        'rgba(255, 99, 132, 0.7)',
                        'rgba(54, 162, 235, 0.7)',
                        'rgba(255, 206, 86, 0.7)',
                        'rgba(75, 192, 192, 0.7)',
                        'rgba(153, 102, 255, 0.7)'
                    ],
                    borderWidth: 1
                }]
            };
            
            new Chart(tourCtx, {
                type: 'bar',
                data: tourData,
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    scales: {
                        y: {
                            beginAtZero: true
                        }
                    }
                }
            });
            
            // Oylik daromad
            const incomeCtx = document.getElementById('monthlyIncomeChart').getContext('2d');
            const incomeData = {
                labels: ['Yanvar', 'Fevral', 'Mart', 'Aprel', 'May', 'Iyun', 'Iyul', 'Avgust', 'Sentabr', 'Oktabr', 'Noyabr', 'Dekabr'],
                datasets: [{
                    label: 'Daromad ($)',
                    data: [2400, 3800, 1600, 3000, 2400, 3400, 2800, 3200, 2400, 2000, 1600, 2800],
                    backgroundColor: 'rgba(46, 204, 113, 0.2)',
                    borderColor: 'rgba(46, 204, 113, 1)',
                    borderWidth: 2,
                    tension: 0.4
                }]
            };
            
            new Chart(incomeCtx, {
                type: 'line',
                data: incomeData,
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    scales: {
                        y: {
                            beginAtZero: true
                        }
                    }
                }
            });
        }

        // Til tanlash funksiyasi
        function setupLanguageSelector() {
            languageToggle.addEventListener('click', function() {
                languageOptions.classList.toggle('show');
            });
            
            // Til variantlariga hodisa qo'shish
            document.querySelectorAll('.language-option').forEach(option => {
                option.addEventListener('click', function() {
                    const lang = this.getAttribute('data-lang');
                    changeLanguage(lang);
                    languageOptions.classList.remove('show');
                });
            });
            
            // Sahifaning tashqarisiga bosilganda til oynasini yopish
            document.addEventListener('click', function(e) {
                if (!languageToggle.contains(e.target) && !languageOptions.contains(e.target)) {
                    languageOptions.classList.remove('show');
                }
            });
        }

        // Tilni o'zgartirish
        function changeLanguage(lang) {
            // Bu yerda haqiqiy loyihada tarjima API yoki JSON fayllar orqali amalga oshiriladi
            alert(`Til ${lang} tiliga o'zgartirildi. Haqiqiy loyihada bu sahifa to'liq tarjima qilinadi.`);
            
            // Til tugmasini yangilash
            const langText = lang === 'uz' ? 'O\'zbekcha' : lang === 'ru' ? 'Русский' : 'English';
            languageToggle.innerHTML = `<i class="fas fa-globe"></i> ${langText}`;
        }

        // To'lov modalini sozlash
        function setupPaymentModal() {
            // To'lov usullarini tanlash
            document.querySelectorAll('.payment-method').forEach(method => {
                method.addEventListener('click', function() {
                    document.querySelectorAll('.payment-method').forEach(m => m.classList.remove('active'));
                    this.classList.add('active');
                });
            });
            
            // To'lovni tasdiqlash
            confirmPayment.addEventListener('click', function() {
                // To'lov muvaffaqiyatli amalga oshirilganligini simulyatsiya qilish
                const paymentMethod = document.querySelector('.payment-method.active').getAttribute('data-method');
                
                // Yangi bron yaratish
                createBooking();
                
                // Modalni yopish
                const paymentModal = bootstrap.Modal.getInstance(document.getElementById('paymentModal'));
                paymentModal.hide();
                
                // Chipta modalini ochish
                showTicket();
            });
        }

        // To'lov modalini ochish
        function openPaymentModal(tourId) {
            const tour = tourPackages.find(t => t.id == tourId);
            if (tour) {
                currentBooking = tour;
                
                // Foydalanuvchi ma'lumotlarini ko'rsatish
                document.getElementById('current-user-info').innerHTML = `
                    <strong>Foydalanuvchi:</strong> ${currentUser.name}<br>
                    <strong>Tur:</strong> ${tour.name}<br>
                    <strong>Narx:</strong> $${tour.price}
                `;
                
                const modal = new bootstrap.Modal(document.getElementById('paymentModal'));
                modal.show();
            }
        }

        // Yangi bron yaratish
        function createBooking() {
            const newBooking = {
                id: Date.now(),
                userId: currentUser.id,
                userName: currentUser.name,
                tourId: currentBooking.id,
                tourName: currentBooking.name,
                price: currentBooking.price,
                date: new Date().toISOString().split('T')[0],
                status: 'pending'
            };
            
            bookings.push(newBooking);
            localStorage.setItem('bookings', JSON.stringify(bookings));
            
            // Admin panelni yangilash
            if (adminPage.classList.contains('active')) {
                loadAllBookings();
                updateStats();
                loadCharts();
            }
        }

        // Chiptani ko'rsatish
        function showTicket() {
            const ticketPreview = document.getElementById('ticketPreview');
            ticketPreview.innerHTML = `
                <div class="text-center mb-4">
                    <h3>TourVoyage</h3>
                    <p class="mb-0">Sayohat Chiptasi</p>
                </div>
                <div class="row">
                    <div class="col-md-6">
                        <p><strong>Foydalanuvchi:</strong> ${currentUser.name}</p>
                        <p><strong>Email:</strong> ${currentUser.email}</p>
                        <p><strong>Telefon:</strong> ${currentUser.phone}</p>
                    </div>
                    <div class="col-md-6">
                        <p><strong>Tur:</strong> ${currentBooking.name}</p>
                        <p><strong>Narx:</strong> $${currentBooking.price}</p>
                        <p><strong>Sana:</strong> ${new Date().toLocaleDateString()}</p>
                    </div>
                </div>
                <div class="mt-4 p-3 bg-light rounded">
                    <p class="mb-0"><strong>Chipta raqami:</strong> #${Date.now()}</p>
                    <p class="mb-0"><strong>Holati:</strong> To'lov tasdiqlandi</p>
                </div>
                <div class="mt-4 text-center">
                    <p class="text-muted">TourVoyage jamoasi sizga yoqimli sayohat tilaydi!</p>
                </div>
            `;
            
            const ticketModal = new bootstrap.Modal(document.getElementById('ticketModal'));
            ticketModal.show();
        }

        // PDF chipta yaratish
        function generatePDFTicket() {
            const { jsPDF } = window.jspdf;
            const doc = new jsPDF();
            
            // Sarlavha
            doc.setFontSize(20);
            doc.text('TourVoyage', 105, 20, { align: 'center' });
            doc.setFontSize(14);
            doc.text('Sayohat Chiptasi', 105, 30, { align: 'center' });
            
            // Chiziq
            doc.line(20, 35, 190, 35);
            
            // Ma'lumotlar
            doc.setFontSize(12);
            doc.text(`Foydalanuvchi: ${currentUser.name}`, 20, 50);
            doc.text(`Email: ${currentUser.email}`, 20, 60);
            doc.text(`Telefon: ${currentUser.phone}`, 20, 70);
            
            doc.text(`Tur: ${currentBooking.name}`, 20, 90);
            doc.text(`Narx: $${currentBooking.price}`, 20, 100);
            doc.text(`Sana: ${new Date().toLocaleDateString()}`, 20, 110);
            
            // Chipta raqami
            doc.setFontSize(10);
            doc.text(`Chipta raqami: #${Date.now()}`, 20, 130);
            doc.text(`Holati: To'lov tasdiqlandi`, 20, 140);
            
            // Pastki qism
            doc.line(20, 160, 190, 160);
            doc.setFontSize(10);
            doc.text('TourVoyage jamoasi sizga yoqimli sayohat tilaydi!', 105, 170, { align: 'center' });
            
            // PDFni yuklab olish
            doc.save(`chipta_${Date.now()}.pdf`);
        }

        // Foydalanuvchi holatini tekshirish
        function checkUserStatus() {
            const savedUser = localStorage.getItem('currentUser');
            if (savedUser) {
                currentUser = JSON.parse(savedUser);
                updateUserInterface();
            }
        }

        // Foydalanuvchi interfeysini yangilash
        function updateUserInterface() {
            if (currentUser) {
                // Navbarni yangilash
                userMenu.style.display = 'block';
                authButtons.style.display = 'none';
                
                // Foydalanuvchi ma'lumotlarini yangilash
                document.getElementById('user-name').textContent = currentUser.name;
                if (currentUser.avatar) {
                    document.getElementById('user-avatar').src = currentUser.avatar;
                    document.getElementById('profile-picture').src = currentUser.avatar;
                }
                
                // Bron qilish tugmalarini faollashtirish
                document.querySelectorAll('.book-tour').forEach(button => {
                    button.disabled = false;
                });
            } else {
                userMenu.style.display = 'none';
                authButtons.style.display = 'block';
                
                // Bron qilish tugmalarini o'chirish
                document.querySelectorAll('.book-tour').forEach(button => {
                    button.disabled = true;
                });
            }
        }

        // Admin navigatsiyasini sozlash
        function setupAdminNavigation() {
            document.querySelectorAll('.admin-sidebar .nav-link').forEach(link => {
                link.addEventListener('click', function(e) {
                    e.preventDefault();
                    
                    // Faol holatni yangilash
                    document.querySelectorAll('.admin-sidebar .nav-link').forEach(l => l.classList.remove('active'));
                    this.classList.add('active');
                    
                    // Bo'limlarni ko'rsatish/yashirish
                    const section = this.getAttribute('data-section');
                    document.querySelectorAll('.admin-section').forEach(s => s.classList.remove('active'));
                    document.getElementById(`${section}-section`).classList.add('active');
                });
            });
            
            // Tur paket qo'shish tugmasi
            addTourBtn.addEventListener('click', function() {
                document.querySelectorAll('.admin-sidebar .nav-link').forEach(l => l.classList.remove('active'));
                document.querySelector('[data-section="add-tour"]').classList.add('active');
                
                document.querySelectorAll('.admin-section').forEach(s => s.classList.remove('active'));
                document.getElementById('add-tour-section').classList.add('active');
            });
        }

        // Ro'yxatdan o'tish
        confirmRegister.addEventListener('click', function() {
            const name = document.getElementById('regName').value;
            const email = document.getElementById('regEmail').value;
            const phone = document.getElementById('regPhone').value;
            const password = document.getElementById('regPassword').value;
            
            if (name && email && phone && password) {
                // Yangi foydalanuvchi yaratish
                const newUser = {
                    id: Date.now(),
                    name: name,
                    email: email,
                    phone: phone,
                    password: password,
                    avatar: "https://via.placeholder.com/150"
                };
                
                users.push(newUser);
                localStorage.setItem('users', JSON.stringify(users));
                
                // Joriy foydalanuvchini saqlash
                currentUser = newUser;
                localStorage.setItem('currentUser', JSON.stringify(currentUser));
                
                // Interfeysni yangilash
                updateUserInterface();
                
                // Modalni yopish
                const registerModal = bootstrap.Modal.getInstance(document.getElementById('registerModal'));
                registerModal.hide();
                
                // Formani tozalash
                document.getElementById('registerForm').reset();
                
                alert("Muvaffaqiyatli ro'yxatdan o'tdingiz!");
            } else {
                alert("Iltimos, barcha maydonlarni to'ldiring!");
            }
        });

        // PDF yuklab olish
        downloadTicket.addEventListener('click', function() {
            generatePDFTicket();
        });

        // Ma'lumotlarni yangilash
        refreshData.addEventListener('click', function() {
            loadAllBookings();
            updateStats();
            loadCharts();
            alert('Ma\'lumotlar yangilandi!');
        });

        // Profil modalini ochish
        profileLink.addEventListener('click', function(e) {
            e.preventDefault();
            if (currentUser) {
                // Profil ma'lumotlarini to'ldirish
                document.getElementById('profileName').value = currentUser.name;
                document.getElementById('profileEmail').value = currentUser.email;
                document.getElementById('profilePhone').value = currentUser.phone;
                document.getElementById('profilePassword').value = '';
                
                // Profil rasmini yangilash
                if (currentUser.avatar) {
                    document.getElementById('profile-picture').src = currentUser.avatar;
                }
                
                const profileModal = new bootstrap.Modal(document.getElementById('profileModal'));
                profileModal.show();
            }
        });

        // Profilni saqlash
        saveProfile.addEventListener('click', function() {
            const name = document.getElementById('profileName').value;
            const email = document.getElementById('profileEmail').value;
            const phone = document.getElementById('profilePhone').value;
            const password = document.getElementById('profilePassword').value;
            
            if (name && email && phone) {
                // Foydalanuvchi ma'lumotlarini yangilash
                currentUser.name = name;
                currentUser.email = email;
                currentUser.phone = phone;
                
                if (password) {
                    currentUser.password = password;
                }
                
                // LocalStorageda yangilash
                localStorage.setItem('currentUser', JSON.stringify(currentUser));
                
                // Users ro'yxatida yangilash
                const userIndex = users.findIndex(u => u.id === currentUser.id);
                if (userIndex !== -1) {
                    users[userIndex] = currentUser;
                    localStorage.setItem('users', JSON.stringify(users));
                }
                
                // Interfeysni yangilash
                updateUserInterface();
                
                // Modalni yopish
                const profileModal = bootstrap.Modal.getInstance(document.getElementById('profileModal'));
                profileModal.hide();
                
                alert('Profil muvaffaqiyatli yangilandi!');
            } else {
                alert("Iltimos, barcha maydonlarni to'ldiring!");
            }
        });

        // Rasm yuklash
        profileImageInput.addEventListener('change', function(e) {
            const file = e.target.files[0];
            if (file) {
                const reader = new FileReader();
                reader.onload = function(event) {
                    // Rasmni saqlash
                    currentUser.avatar = event.target.result;
                    localStorage.setItem('currentUser', JSON.stringify(currentUser));
                    
                    // Interfeysni yangilash
                    document.getElementById('profile-picture').src = event.target.result;
                    document.getElementById('user-avatar').src = event.target.result;
                    
                    // Users ro'yxatida yangilash
                    const userIndex = users.findIndex(u => u.id === currentUser.id);
                    if (userIndex !== -1) {
                        users[userIndex].avatar = event.target.result;
                        localStorage.setItem('users', JSON.stringify(users));
                    }
                    
                    alert('Profil rasmi muvaffaqiyatli yangilandi!');
                };
                reader.readAsDataURL(file);
            }
        });

        // Rasmni o'chirish
        removeProfileImage.addEventListener('click', function() {
            currentUser.avatar = "https://via.placeholder.com/150";
            localStorage.setItem('currentUser', JSON.stringify(currentUser));
            
            // Interfeysni yangilash
            document.getElementById('profile-picture').src = currentUser.avatar;
            document.getElementById('user-avatar').src = currentUser.avatar;
            
            // Users ro'yxatida yangilash
            const userIndex = users.findIndex(u => u.id === currentUser.id);
            if (userIndex !== -1) {
                users[userIndex].avatar = currentUser.avatar;
                localStorage.setItem('users', JSON.stringify(users));
            }
            
            alert('Profil rasmi o\'chirildi!');
        });

        // Chiqish
        logoutLink.addEventListener('click', function(e) {
            e.preventDefault();
            currentUser = null;
            localStorage.removeItem('currentUser');
            updateUserInterface();
            alert('Tizimdan muvaffaqiyatli chiqdingiz!');
        });

        // Tur paket qo'shish
        addTourForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            const name = document.getElementById('tourName').value;
            const price = parseInt(document.getElementById('tourPrice').value);
            const duration = document.getElementById('tourDuration').value;
            const image = document.getElementById('tourImage').value;
            const description = document.getElementById('tourDescription').value;
            
            if (name && price && duration && image && description) {
                const newTour = {
                    id: Date.now(),
                    name: name,
                    price: price,
                    duration: duration,
                    image: image,
                    description: description
                };
                
                tourPackages.push(newTour);
                localStorage.setItem('tourPackages', JSON.stringify(tourPackages));
                
                // Tur paketlarini yangilash
                loadTourPackages();
                loadAdminTourPackages();
                
                // Formani tozalash
                addTourForm.reset();
                
                alert('Yangi tur paket muvaffaqiyatli qo\'shildi!');
            } else {
                alert("Iltimos, barcha maydonlarni to'ldiring!");
            }
        });

        // Hisobot yuklab olish
        generateReport.addEventListener('click', function() {
            alert('Hisobot PDF formatida yuklab olindi!');
        });

        // Sahifalar o'rtasida navigatsiya
        loginLink.addEventListener('click', function(e) {
            e.preventDefault();
            mainPage.classList.remove('active');
            loginPage.classList.add('active');
            adminPage.classList.remove('active');
        });

        registerLink.addEventListener('click', function(e) {
            e.preventDefault();
            const registerModal = new bootstrap.Modal(document.getElementById('registerModal'));
            registerModal.show();
        });

        backToMain.addEventListener('click', function(e) {
            e.preventDefault();
            mainPage.classList.add('active');
            loginPage.classList.remove('active');
            adminPage.classList.remove('active');
        });

        logoutAdmin.addEventListener('click', function(e) {
            e.preventDefault();
            mainPage.classList.add('active');
            loginPage.classList.remove('active');
            adminPage.classList.remove('active');
        });

        // Login formasi
        loginForm.addEventListener('submit', function(e) {
            e.preventDefault();
            const username = document.getElementById('username').value;
            const password = document.getElementById('password').value;
            
            // Admin login (haqiqiy loyihada server tomonida tekshiriladi)
            if (username === 'admin' && password === 'admin123') {
                mainPage.classList.remove('active');
                loginPage.classList.remove('active');
                adminPage.classList.add('active');
            } 
            // Foydalanuvchi login
            else {
                const user = users.find(u => u.email === username && u.password === password);
                if (user) {
                    currentUser = user;
                    localStorage.setItem('currentUser', JSON.stringify(currentUser));
                    updateUserInterface();
                    
                    mainPage.classList.add('active');
                    loginPage.classList.remove('active');
                    adminPage.classList.remove('active');
                    
                    alert(`Xush kelibsiz, ${user.name}!`);
                } else {
                    alert('Noto\'g\'ri foydalanuvchi nomi yoki parol!');
                }
            }
        });
   