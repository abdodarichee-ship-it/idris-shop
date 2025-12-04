// script.js - الملف المعدل لإرسال البيانات إلى Formcarry

// متغيرات عامة
let currentImageIndex = 0;
let selectedColors = [];
let selectedSizes = [];
let touchStartX = 0;
let touchEndX = 0;
let selectedDeliveryMethod = 'delivery';

// عند تحميل الصفحة
document.addEventListener('DOMContentLoaded', function() {
    console.log('جاري تحميل الصفحة...');
    
    // تحميل بيانات المنتج
    loadProductData();
    
    // تحميل الولايات والبلديات
    loadWilayasAndCommunes();
    
    // إعداد مستمعي الأحداث
    setupEventListeners();
    
    // تحديث ملخص الطلب أول مرة
    updateOrderSummary();
});

// 1. تحميل بيانات المنتج
function loadProductData() {
    console.log('جاري تحميل بيانات المنتج...');
    
    if (typeof PRODUCT_DATA === 'undefined') {
        console.error('لم يتم تحميل ملف data.js!');
        showAlert('خطأ في تحميل بيانات المنتج', 'error');
        return;
    }
    
    console.log('بيانات المنتج:', PRODUCT_DATA);
    
    // تعيين عنوان الموقع
    if (PRODUCT_DATA.siteTitle) {
        document.getElementById('site-title').textContent = PRODUCT_DATA.siteTitle;
        document.title = PRODUCT_DATA.siteTitle;
    }
    
    // تعيين رقم الهاتف
    if (PRODUCT_DATA.contactPhone) {
        document.getElementById('contact-phone').textContent = PRODUCT_DATA.contactPhone;
        document.getElementById('footer-phone').textContent = PRODUCT_DATA.contactPhone;
    }
    
    // تحميل اسم المنتج
    const productNameElement = document.getElementById('product-name');
    if (productNameElement && PRODUCT_DATA.productName) {
        productNameElement.textContent = PRODUCT_DATA.productName;
        document.getElementById('summary-product-name').textContent = PRODUCT_DATA.productName;
    }
    
    // تحميل سعر المنتج
    const productPriceElement = document.getElementById('product-price');
    if (productPriceElement && PRODUCT_DATA.productPrice) {
        const price = PRODUCT_DATA.productPrice;
        productPriceElement.textContent = formatPrice(price) + ' دج';
    }
    
    // تحميل وصف المنتج
    if (PRODUCT_DATA.productDescription) {
        document.getElementById('product-description-text').textContent = PRODUCT_DATA.productDescription;
    }
    
    // تحميل الصور
    loadProductImages();
    
    // تحميل الألوان
    loadColors();
    
    // تحميل المقاسات
    loadSizes();
    
    // تحديث الحالة الأولية
    updateTotalPrice();
}

// 2. تحميل الصور مع دعم السحب
function loadProductImages() {
    const mainImage = document.getElementById('main-image');
    const thumbnailsContainer = document.getElementById('thumbnails-container');
    const totalImagesSpan = document.getElementById('total-images');
    
    if (!mainImage || !thumbnailsContainer) return;
    
    // تنظيف المحتوى القديم
    thumbnailsContainer.innerHTML = '';
    
    // تعيين عدد الصور الكلي
    const images = PRODUCT_DATA.productImages || [];
    totalImagesSpan.textContent = images.length;
    
    if (images.length > 0) {
        // تعيين الصورة الأولى
        mainImage.src = images[0];
        mainImage.alt = PRODUCT_DATA.productName || 'صورة المنتج';
        
        // إضافة الصور المصغرة
        images.forEach((image, index) => {
            const thumbnail = document.createElement('div');
            thumbnail.className = 'thumbnail' + (index === 0 ? ' active' : '');
            thumbnail.dataset.index = index;
            
            const img = document.createElement('img');
            img.src = image;
            img.alt = `صورة ${index + 1}`;
            img.loading = 'lazy';
            
            thumbnail.appendChild(img);
            
            // حدث النقر على الصورة المصغرة
            thumbnail.addEventListener('click', function() {
                changeImage(index);
            });
            
            thumbnailsContainer.appendChild(thumbnail);
        });
        
        // إعداد التنقل بين الصور
        setupImageNavigation();
        
        // إضافة دعم السحب (Swipe)
        setupSwipeGestures();
    } else {
        // صورة افتراضية
        mainImage.src = 'https://via.placeholder.com/600x400?text=صورة+المنتج';
        mainImage.alt = 'صورة المنتج';
    }
}

// 3. إعداد التنقل بين الصور
function setupImageNavigation() {
    const prevBtn = document.querySelector('.image-nav.prev');
    const nextBtn = document.querySelector('.image-nav.next');
    
    if (prevBtn) {
        prevBtn.addEventListener('click', function() {
            changeImage(currentImageIndex - 1);
        });
    }
    
    if (nextBtn) {
        nextBtn.addEventListener('click', function() {
            changeImage(currentImageIndex + 1);
        });
    }
}

// 4. تغيير الصورة
function changeImage(index) {
    const images = PRODUCT_DATA.productImages || [];
    if (images.length === 0) return;
    
    // ضبط الفهرس ضمن الحدود
    if (index < 0) index = images.length - 1;
    if (index >= images.length) index = 0;
    
    currentImageIndex = index;
    
    // تحديث الصورة الرئيسية
    const mainImage = document.getElementById('main-image');
    if (mainImage) {
        mainImage.src = images[index];
        mainImage.alt = `صورة ${index + 1}`;
    }
    
    // تحديث المؤشر
    document.getElementById('current-image').textContent = index + 1;
    
    // تحديث الصور المصغرة النشطة
    document.querySelectorAll('.thumbnail').forEach((thumb, i) => {
        thumb.classList.toggle('active', i === index);
    });
}

// 5. إعداد السحب باللمس
function setupSwipeGestures() {
    const mainImageContainer = document.querySelector('.main-image-container');
    if (!mainImageContainer) return;
    
    mainImageContainer.addEventListener('touchstart', function(e) {
        touchStartX = e.changedTouches[0].screenX;
    }, {passive: true});
    
    mainImageContainer.addEventListener('touchend', function(e) {
        touchEndX = e.changedTouches[0].screenX;
        handleSwipe();
    }, {passive: true});
    
    // دعم السحب بالفأرة للاختبار
    let mouseDownX = 0;
    let mouseUpX = 0;
    
    mainImageContainer.addEventListener('mousedown', function(e) {
        mouseDownX = e.clientX;
    });
    
    mainImageContainer.addEventListener('mouseup', function(e) {
        mouseUpX = e.clientX;
        const diff = mouseDownX - mouseUpX;
        
        if (Math.abs(diff) > 50) {
            if (diff > 0) {
                changeImage(currentImageIndex + 1);
            } else {
                changeImage(currentImageIndex - 1);
            }
        }
    });
}

// 6. معالجة السحب
function handleSwipe() {
    const swipeThreshold = 50;
    const swipeLength = touchEndX - touchStartX;
    
    if (Math.abs(swipeLength) > swipeThreshold) {
        if (swipeLength > 0) {
            changeImage(currentImageIndex - 1);
        } else {
            changeImage(currentImageIndex + 1);
        }
    }
}

// 7. تحميل الألوان
function loadColors() {
    const colorsContainer = document.getElementById('colors-container');
    if (!colorsContainer) return;
    
    colorsContainer.innerHTML = '';
    selectedColors = PRODUCT_DATA.defaultColors ? [...PRODUCT_DATA.defaultColors] : [];
    
    if (PRODUCT_DATA.colors && PRODUCT_DATA.colors.length > 0) {
        PRODUCT_DATA.colors.forEach(color => {
            const colorOption = document.createElement('div');
            colorOption.className = 'option';
            colorOption.textContent = color;
            colorOption.dataset.value = color;
            colorOption.title = `اختر ${color}`;
            
            if (selectedColors.includes(color)) {
                colorOption.classList.add('selected');
            }
            
            colorOption.addEventListener('click', function() {
                this.classList.toggle('selected');
                
                const colorValue = this.dataset.value;
                if (this.classList.contains('selected')) {
                    if (!selectedColors.includes(colorValue)) {
                        selectedColors.push(colorValue);
                    }
                } else {
                    selectedColors = selectedColors.filter(c => c !== colorValue);
                }
                
                updateOrderSummary();
            });
            
            colorsContainer.appendChild(colorOption);
        });
    } else {
        const defaultColor = document.createElement('div');
        defaultColor.className = 'option selected';
        defaultColor.textContent = 'أسود';
        defaultColor.dataset.value = 'أسود';
        colorsContainer.appendChild(defaultColor);
        selectedColors = ['أسود'];
    }
}

// 8. تحميل المقاسات
function loadSizes() {
    const sizesContainer = document.getElementById('sizes-container');
    if (!sizesContainer) return;
    
    sizesContainer.innerHTML = '';
    selectedSizes = PRODUCT_DATA.defaultSizes ? [...PRODUCT_DATA.defaultSizes] : [];
    
    if (PRODUCT_DATA.sizes && PRODUCT_DATA.sizes.length > 0) {
        PRODUCT_DATA.sizes.forEach(size => {
            const sizeOption = document.createElement('div');
            sizeOption.className = 'option';
            sizeOption.textContent = size;
            sizeOption.dataset.value = size;
            sizeOption.title = `اختر مقاس ${size}`;
            
            if (selectedSizes.includes(size)) {
                sizeOption.classList.add('selected');
            }
            
            sizeOption.addEventListener('click', function() {
                this.classList.toggle('selected');
                
                const sizeValue = this.dataset.value;
                if (this.classList.contains('selected')) {
                    if (!selectedSizes.includes(sizeValue)) {
                        selectedSizes.push(sizeValue);
                    }
                } else {
                    selectedSizes = selectedSizes.filter(s => s !== sizeValue);
                }
                
                updateOrderSummary();
            });
            
            sizesContainer.appendChild(sizeOption);
        });
    } else {
        const defaultSize = document.createElement('div');
        defaultSize.className = 'option selected';
        defaultSize.textContent = 'M';
        defaultSize.dataset.value = 'M';
        sizesContainer.appendChild(defaultSize);
        selectedSizes = ['M'];
    }
}

// 9. تحميل الولايات والبلديات
function loadWilayasAndCommunes() {
    console.log('جاري تحميل قائمة الولايات...');
    
    const wilayaSelect = document.getElementById('wilaya-select');
    if (!wilayaSelect) {
        console.error('عنصر اختيار الولاية غير موجود!');
        return;
    }
    
    // التأكد من وجود بيانات الولايات
    if (typeof WILAYAS_DATA === 'undefined') {
        console.error('لم يتم تحميل ملف wilaya.js!');
        
        // عرض رسالة للمستخدم
        wilayaSelect.innerHTML = '<option value="">خطأ في تحميل الولايات</option>';
        showAlert('خطأ في تحميل قائمة الولايات، يرجى تحديث الصفحة', 'error');
        return;
    }
    
    console.log(`تم تحميل ${WILAYAS_DATA.length} ولاية`);
    
    // تنظيف القائمة القديمة
    wilayaSelect.innerHTML = '<option value="">اختر ولايتك</option>';
    
    // التحقق من صحة البيانات
    if (!Array.isArray(WILAYAS_DATA) || WILAYAS_DATA.length === 0) {
        console.error('بيانات الولايات غير صحيحة أو فارغة!');
        wilayaSelect.innerHTML += '<option value="" disabled>خطأ في بيانات الولايات</option>';
        return;
    }
    
    // نسخ المصفوفة لعدم تعديل الأصلية
    const sortedWilayas = [...WILAYAS_DATA];
    
    // ترتيب الولايات حسب الرقم الموجود في الاسم
    sortedWilayas.sort((a, b) => {
        try {
            // استخراج الرقم من اسم الولاية
            const getWilayaNumber = (wilayaName) => {
                if (!wilayaName) return 1000;
                const match = wilayaName.match(/^(\d+)/);
                return match ? parseInt(match[1]) : 1000;
            };
            
            const numA = getWilayaNumber(a.name);
            const numB = getWilayaNumber(b.name);
            return numA - numB;
        } catch (error) {
            console.error('خطأ في ترتيب الولايات:', error);
            return 0;
        }
    });
    
    // إضافة جميع الولايات
    sortedWilayas.forEach((wilaya, index) => {
        try {
            // التحقق من أن الكائن يحتوي على name و communes
            if (!wilaya || !wilaya.name || !wilaya.communes) {
                console.warn(`بيانات غير مكتملة للولاية رقم ${index + 1}`);
                return;
            }
            
            const option = document.createElement('option');
            option.value = wilaya.name;
            option.textContent = wilaya.name;
            option.dataset.index = index;
            wilayaSelect.appendChild(option);
        } catch (error) {
            console.error(`خطأ في إضافة ولاية ${index}:`, error);
        }
    });
    
    console.log(`تم تحميل ${sortedWilayas.length} ولاية بنجاح`);
    
    // إعداد حدث تغيير الولاية
    setupWilayaChangeEvent();
}

// 10. إعداد حدث تغيير الولاية
function setupWilayaChangeEvent() {
    const wilayaSelect = document.getElementById('wilaya-select');
    const baladiyaSelect = document.getElementById('baladiya-select');
    
    if (!wilayaSelect || !baladiyaSelect) {
        console.error('عناصر الولاية أو البلدية غير موجودة!');
        return;
    }
    
    wilayaSelect.addEventListener('change', function() {
        const selectedWilayaName = this.value;
        console.log(`تم اختيار ولاية: ${selectedWilayaName}`);
        
        baladiyaSelect.disabled = !selectedWilayaName;
        baladiyaSelect.innerHTML = '<option value="">اختر بلديتك</option>';
        
        if (selectedWilayaName) {
            // البحث عن الولاية المختارة
            const selectedWilaya = WILAYAS_DATA.find(w => w.name === selectedWilayaName);
            
            if (selectedWilaya && selectedWilaya.communes) {
                console.log(`عدد البلديات: ${selectedWilaya.communes.length}`);
                
                // نسخ وترتيب البلديات أبجدياً
                const sortedCommunes = [...selectedWilaya.communes].sort((a, b) => {
                    return a.localeCompare(b, 'ar');
                });
                
                // إضافة بلديات الولاية المختارة
                sortedCommunes.forEach((commune, index) => {
                    const option = document.createElement('option');
                    option.value = commune;
                    option.textContent = commune;
                    option.dataset.index = index;
                    baladiyaSelect.appendChild(option);
                });
            } else {
                console.error(`لم يتم العثور على بلديات للولاية: ${selectedWilayaName}`);
                showAlert('خطأ في تحميل بلديات الولاية المختارة', 'error');
            }
        }
    });
}

// 11. إعداد مستمعي الأحداث
function setupEventListeners() {
    console.log('جاري إعداد مستمعي الأحداث...');
    
    // التحكم بالكمية
    const quantityInput = document.getElementById('quantity-input');
    const minusBtn = document.querySelector('.quantity-btn.minus');
    const plusBtn = document.querySelector('.quantity-btn.plus');
    
    if (minusBtn) {
        minusBtn.addEventListener('click', function() {
            let currentValue = parseInt(quantityInput.value) || 1;
            if (currentValue > 1) {
                quantityInput.value = currentValue - 1;
                updateTotalPrice();
                updateOrderSummary();
            }
        });
    }
    
    if (plusBtn) {
        plusBtn.addEventListener('click', function() {
            let currentValue = parseInt(quantityInput.value) || 1;
            if (currentValue < 99) {
                quantityInput.value = currentValue + 1;
                updateTotalPrice();
                updateOrderSummary();
            }
        });
    }
    
    if (quantityInput) {
        quantityInput.addEventListener('change', function() {
            let value = parseInt(this.value) || 1;
            if (value < 1) value = 1;
            if (value > 99) value = 99;
            this.value = value;
            updateTotalPrice();
            updateOrderSummary();
        });
    }
    
    // طريقة الاستلام
    const deliveryOptions = document.querySelectorAll('.delivery-method .option');
    if (deliveryOptions.length > 0) {
        deliveryOptions.forEach(option => {
            option.addEventListener('click', function() {
                document.querySelectorAll('.delivery-method .option').forEach(opt => {
                    opt.classList.remove('selected');
                });
                this.classList.add('selected');
                selectedDeliveryMethod = this.dataset.value;
                document.getElementById('summary-delivery').textContent = 
                    selectedDeliveryMethod === 'delivery' ? 'توصيل للمنزل' : 'استلام من المتجر';
                updateOrderSummary();
            });
        });
    }
    
    // حدث إرسال الفورم
    const orderForm = document.getElementById('order-form');
    if (orderForm) {
        orderForm.addEventListener('submit', function(e) {
            e.preventDefault();
            console.log('تم النقر على زر تأكيد الطلب');
            
            if (validateForm()) {
                processOrder();
            }
        });
    }
    
    // تحديث الفورم عند تغيير القيم
    document.querySelectorAll('#order-form input, #order-form select, #order-form textarea').forEach(element => {
        element.addEventListener('change', updateOrderSummary);
    });
    
    console.log('تم إعداد جميع مستمعي الأحداث');
}

// 12. تحديث السعر الإجمالي
function updateTotalPrice() {
    const quantityInput = document.getElementById('quantity-input');
    const quantity = parseInt(quantityInput?.value) || 1;
    const price = PRODUCT_DATA.productPrice || 0;
    const totalPrice = quantity * price;
    
    return totalPrice;
}

// 13. تحديث ملخص الطلب
function updateOrderSummary() {
    // الكمية
    const quantity = document.getElementById('quantity-input').value || 1;
    document.getElementById('summary-quantity').textContent = quantity;
    
    // الألوان
    const colorsSummary = document.getElementById('summary-colors');
    if (colorsSummary) {
        colorsSummary.textContent = selectedColors.length > 0 
            ? selectedColors.join(', ') 
            : 'لم يتم اختيار ألوان';
    }
    
    // المقاسات
    const sizesSummary = document.getElementById('summary-sizes');
    if (sizesSummary) {
        sizesSummary.textContent = selectedSizes.length > 0 
            ? selectedSizes.join(', ') 
            : 'لم يتم اختيار مقاسات';
    }
    
    // طريقة الاستلام
    const deliverySummary = document.getElementById('summary-delivery');
    if (deliverySummary) {
        deliverySummary.textContent = selectedDeliveryMethod === 'delivery' 
            ? 'توصيل للمنزل' 
            : 'استلام من المتجر';
    }
    
    // السعر الإجمالي
    const totalPrice = updateTotalPrice();
    const totalSummary = document.getElementById('summary-total');
    if (totalSummary) {
        totalSummary.textContent = formatPrice(totalPrice) + ' دج';
    }
}

// 14. معالجة الطلب وإرساله إلى Formcarry
function processOrder() {
    // جمع البيانات
    const formData = collectFormData();
    
    // إرسال البيانات إلى Formcarry
    sendToFormcarry(formData);
}

// 15. جمع بيانات الفورم
function collectFormData() {
    const formData = {
        date: new Date().toLocaleString('ar-DZ'),
        name: document.getElementById('full-name')?.value || '',
        phone: document.getElementById('phone')?.value || '',
        wilaya: document.getElementById('wilaya-select')?.value || '',
        baladiya: document.getElementById('baladiya-select')?.value || '',
        address: document.getElementById('address')?.value || '',
        notes: document.getElementById('notes')?.value || '',
        product: PRODUCT_DATA.productName || '',
        colors: selectedColors,
        sizes: selectedSizes,
        quantity: document.getElementById('quantity-input')?.value || '1',
        deliveryMethod: selectedDeliveryMethod,
        unitPrice: PRODUCT_DATA.productPrice || 0,
        totalPrice: updateTotalPrice(),
        // إضافة البريد الإلكتروني إذا أردت (يمكنك طلبه في الفورم)
        email: 'customer@example.com' // يمكنك إضافة حقل إيميل في الفورم
    };
    
    return formData;
}

// 16. إرسال البيانات إلى Formcarry
function sendToFormcarry(formData) {
    // عرض رسالة جاري الإرسال
    showAlert('جاري إرسال طلبك...', 'success');
    
    // إعداد بيانات الإرسال
    const submissionData = {
        name: formData.name,
        phone: formData.phone,
        wilaya: formData.wilaya,
        baladiya: formData.baladiya,
        address: formData.address,
        notes: formData.notes,
        product: formData.product,
        colors: formData.colors.join(', '),
        sizes: formData.sizes.join(', '),
        quantity: formData.quantity,
        delivery_method: formData.deliveryMethod === 'delivery' ? 'توصيل للمنزل' : 'استلام من المتجر',
        unit_price: formatPrice(formData.unitPrice) + ' دج',
        total_price: formatPrice(formData.totalPrice) + ' دج',
        order_date: formData.date,
        // يمكن إضافة المزيد من الحقول حسب حاجتك
        source: 'Idris Shop Dz Website',
        timestamp: new Date().toISOString()
    };
    
    // إرسال البيانات باستخدام Fetch API
    fetch('https://formcarry.com/s/xEZmIDvNpRM', {
        method: 'POST',
        headers: {
            'Accept': 'application/json',
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(submissionData)
    })
    .then(response => response.json())
    .then(data => {
        console.log('تم الإرسال بنجاح:', data);
        
        if (data.status === 'success' || data.code === 200) {
            showAlert('تم إرسال طلبك بنجاح! سنتصل بك قريباً.', 'success');
            
            // إعادة تعيين الفورم بعد إرسال ناجح
            setTimeout(() => {
                resetForm();
            }, 2000);
        } else {
            showAlert('حدث خطأ في الإرسال. يرجى المحاولة مرة أخرى.', 'error');
        }
    })
    .catch(error => {
        console.error('خطأ في الإرسال:', error);
        showAlert('فشل إرسال الطلب. تأكد من اتصالك بالإنترنت وحاول مرة أخرى.', 'error');
    });
}

// 17. التحقق من صحة الفورم
function validateForm() {
    let isValid = true;
    
    // مسح الأخطاء السابقة
    document.querySelectorAll('.form-error').forEach(el => el.textContent = '');
    
    // التحقق من الاسم
    const nameInput = document.getElementById('full-name');
    if (!nameInput?.value.trim()) {
        document.getElementById('name-error').textContent = 'الرجاء إدخال الاسم الكامل';
        isValid = false;
        if (isValid) nameInput.focus();
    }
    
    // التحقق من الهاتف
    const phoneInput = document.getElementById('phone');
    const phoneRegex = /^[0-9]{10}$/;
    if (!phoneInput?.value.trim()) {
        document.getElementById('phone-error').textContent = 'الرجاء إدخال رقم الهاتف';
        isValid = false;
        if (isValid) phoneInput.focus();
    } else if (!phoneRegex.test(phoneInput.value.replace(/\D/g, ''))) {
        document.getElementById('phone-error').textContent = 'رقم الهاتف غير صحيح (يجب أن يكون 10 أرقام)';
        isValid = false;
        if (isValid) phoneInput.focus();
    }
    
    // التحقق من الولاية
    const wilayaSelect = document.getElementById('wilaya-select');
    if (!wilayaSelect?.value) {
        document.getElementById('wilaya-error').textContent = 'الرجاء اختيار الولاية';
        isValid = false;
        if (isValid) wilayaSelect.focus();
    }
    
    // التحقق من البلدية
    const baladiyaSelect = document.getElementById('baladiya-select');
    if (!baladiyaSelect?.value) {
        document.getElementById('baladiya-error').textContent = 'الرجاء اختيار البلدية';
        isValid = false;
        if (isValid) baladiyaSelect.focus();
    }
    
    // التحقق من العنوان
    const addressInput = document.getElementById('address');
    if (!addressInput?.value.trim()) {
        document.getElementById('address-error').textContent = 'الرجاء إدخال العنوان التفصيلي';
        isValid = false;
        if (isValid) addressInput.focus();
    }
    
    // التحقق من وجود ألوان مختارة
    if (selectedColors.length === 0) {
        showAlert('يرجى اختيار لون واحد على الأقل للمنتج', 'error');
        isValid = false;
    }
    
    // التحقق من وجود مقاسات مختارة
    if (selectedSizes.length === 0) {
        showAlert('يرجى اختيار مقاس واحد على الأقل للمنتج', 'error');
        isValid = false;
    }
    
    if (!isValid) {
        showAlert('يرجى تصحيح الأخطاء في النموذج', 'error');
    }
    
    return isValid;
}

// 18. إعادة تعيين الفورم
function resetForm() {
    const orderForm = document.getElementById('order-form');
    if (orderForm) {
        orderForm.reset();
    }
    
    // إعادة تعيين الألوان والمقاسات
    selectedColors = PRODUCT_DATA.defaultColors ? [...PRODUCT_DATA.defaultColors] : [];
    selectedSizes = PRODUCT_DATA.defaultSizes ? [...PRODUCT_DATA.defaultSizes] : [];
    
    // تحديث واجهة الألوان والمقاسات
    updateColorAndSizeDisplay();
    
    // إعادة تعيين طريقة الاستلام
    selectedDeliveryMethod = 'delivery';
    document.querySelectorAll('.delivery-method .option').forEach(option => {
        option.classList.remove('selected');
        if (option.dataset.value === 'delivery') {
            option.classList.add('selected');
        }
    });
    
    // تحديث ملخص الطلب
    updateOrderSummary();
    
    // إعادة تعيين أخطاء الفورم
    document.querySelectorAll('.form-error').forEach(el => el.textContent = '');
}

// 19. تحديث عرض الألوان والمقاسات
function updateColorAndSizeDisplay() {
    // تحديث الألوان
    const colorOptions = document.querySelectorAll('#colors-container .option');
    colorOptions.forEach(option => {
        const colorValue = option.dataset.value;
        if (selectedColors.includes(colorValue)) {
            option.classList.add('selected');
        } else {
            option.classList.remove('selected');
        }
    });
    
    // تحديث المقاسات
    const sizeOptions = document.querySelectorAll('#sizes-container .option');
    sizeOptions.forEach(option => {
        const sizeValue = option.dataset.value;
        if (selectedSizes.includes(sizeValue)) {
            option.classList.add('selected');
        } else {
            option.classList.remove('selected');
        }
    });
}

// 20. تنسيق السعر
function formatPrice(price) {
    if (typeof price !== 'number') {
        price = parseInt(price) || 0;
    }
    return price.toLocaleString('ar-DZ');
}

// 21. عرض رسالة تنبيه
function showAlert(message, type = 'success') {
    // إزالة الرسائل القديمة
    const oldAlert = document.querySelector('.alert');
    if (oldAlert) oldAlert.remove();
    
    // إنشاء الرسالة الجديدة
    const alertDiv = document.createElement('div');
    alertDiv.className = `alert ${type}`;
    
    const icon = type === 'success' ? 'fa-check-circle' : 'fa-exclamation-triangle';
    alertDiv.innerHTML = `
        <i class="fas ${icon}"></i>
        <span>${message}</span>
    `;
    
    // إضافة الرسالة أعلى الصفحة
    const container = document.querySelector('.container');
    if (container) {
        container.prepend(alertDiv);
        
        // إزالة الرسالة بعد 5 ثواني
        setTimeout(() => {
            alertDiv.remove();
        }, 5000);
    }
}

// جعل الدوال متاحة من وحدة التحكم
window.app = {
    loadProductData,
    loadWilayasAndCommunes,
    setupEventListeners,
    processOrder,
    validateForm,
    resetForm,
    showAlert,
    formatPrice,
    updateOrderSummary
};

console.log('تم تحميل script.js بنجاح');