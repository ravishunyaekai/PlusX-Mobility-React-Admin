import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Delete from '../../../../assets/images/Delete.svg';
import Edit from '../../../../assets/images/Pen.svg';
import style from './RSAOfflineleads.module.css';
import Cancel from '../../../../assets/images/Cancel.svg';
import View from '../../../../assets/images/ViewEye.svg'
import SubHeader from '../../../SharedComponent/SubHeader/SubHeader'
import Pagination from '../../../SharedComponent/Pagination/Pagination'
import { postRequestWithToken } from '../../../../api/Requests';
import { toast, ToastContainer } from "react-toastify";
import 'react-toastify/dist/ReactToastify.css';
import moment from 'moment';
import Loader from "../../../SharedComponent/Loader/Loader";
import EmptyList from '../../../SharedComponent/EmptyList/EmptyList';
import List from '../../../SharedComponent/List/List';
import { formatIndianNumber } from '../../../../utils/statusMapping';

const statusMapping = {
    'PNR': 'Payment Not Received',
    'CNF': 'Booking Confirmed',
    'A': 'Assigned',
    'ER': 'Enroute',
    'RL': 'Charging Van Reached at Location',
    'CS': 'Charging Started',
    'CC': 'Charging Completed',
    'PU': 'Completed',
    'VP': 'Vehicle Pickup',
    'RS': 'Reached Charging Spot',
    'WC': 'Work Completed',
    'DO': 'Drop Off',
    'C': 'Cancelled',
    'RO': 'Charging Van Reached at Office',
    'NC': 'Not Converted'
}

const dynamicFilters = [
    {
        label: 'Status',
        name: 'status',
        type: 'select',
        options: [
            { value: '', label: 'Select Status' },
            { value: 'confirmed', label: 'Confirmed' },
            { value: 'completed', label: 'Completed' },
            { value: 'cancelled', label: 'Cancelled' },
            { value: 'NC', label: 'Not Converted' }
        ]
    },
    {
        name: 'reason_for_non_conversion',
        label: 'Reason for Non Conversion',
        type: 'select',
        options: [
            { value: '', label: 'Select Reason for Non Conversion' },
            { value: 'price_concern', label: 'Price Concern' },
            { value: 'service_not_available', label: 'Service Not Available' },
            { value: 'customer_not_interested', label: 'Customer Not Interested' },
            { value: 'customer_unreachable', label: 'Customer Unreachable' },
            { value: 'customer_will_book_later', label: 'Customer Will Book Later' },
            { value: 'b2b_leads', label: 'B2B Leads' },
            { value: 'other', label: 'Other' },
        ]
    }
];
const searchTerm = [
    {
        label: 'search',
        name: 'search_text',
        type: 'text'
    }
]

const RSAOfflineleads = () => {
    const userDetails = JSON.parse(sessionStorage.getItem('userDetails'));
    const navigate = useNavigate();
    const [chargerBookingList, setChargerBookingList] = useState([]);
    const [rsaList, setRsaList] = useState([])
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [totalCount, setTotalCount] = useState(null);
    const [filters, setFilters] = useState({ start_date: null, end_date: null });
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedBookingId, setSelectedBookingId] = useState(null);
    const [selectedDriverId, setSelectedDriverId] = useState(null);
    const [selectedRiderId, setSelectedRiderId] = useState(null);
    // const [refresh, setRefresh]                       = useState(false)
    const [showPopup, setShowPopup] = useState(false);
    const [reason, setReason] = useState("");
    const [loading, setLoading] = useState(false);
    const [rowOptions, setRowOptions] = useState([10, 25, 50, 100]);
    const [rowSelected, setARowSelected] = useState(10);
    const [showBookingModal, setShowBookingModal] = useState(false);

    const handleAddBookingClick = () => {
        setShowBookingModal(true);
    };

    const handleBookingCompleted = (completed) => {
        setShowBookingModal(false);

        if (completed) {
            navigate('/electric/ev-road-assistance/add-rsa-offline-leads?status=1');
        } else {
            // Change this route if "No" should open a different page.
            navigate('/electric/ev-road-assistance/add-rsa-offline-leads?status=0');
        }
    };

    const addButtonProps = {
        heading: "Add New Booking",
        link: "/electric/ev-road-assistance/add-rsa-offline-leads",
        onClick: handleAddBookingClick,
    };
    const handleCancelClick = (bookingId, riderId) => {
        setSelectedBookingId(bookingId);
        setSelectedRiderId(riderId)
        setShowPopup(true);
    };
    const handleClosePopup = () => {
        setShowPopup(false);
        setSelectedBookingId(null);
        setSelectedRiderId(null)
        setReason("");
    };
    const handleReasonChange = (e) => {
        setReason(e.target.value);
    };
    const handleRoadAssistanceBookingDetails = (id) => navigate(`/electric/ev-road-assistance/rsa-offline-lead-details/${id}`)
    const handleRoadAssistanceEditBookingDetails = (id) => {
        console.log('Edit ID:', id);

        if (!id) {
            toast.error('Booking ID is missing');
            return;
        }

        navigate(
            `/electric/ev-road-assistance/edit-rsa-offline-leads/${id}`
        );
    };
    const handleConfirmCancel = () => {
        if (!reason.trim()) {
            toast("Please enter a reason for cancellation.", { type: 'error' })
            return;
        }
        const obj = {
            userId: userDetails?.user_id,
            email: userDetails?.email,
            request_id: selectedBookingId,
            rider_id: selectedRiderId,
            reason: reason
        };
        postRequestWithToken('ev-road-assistance-cancel-booking', obj, async (response) => {
            if (response.code === 200) {
                toast(response.message, { type: 'success' })
                setTimeout(() => {
                    fetchList(currentPage, filters);
                }, 1500);
                setShowPopup(false);
                setSelectedBookingId(null);
                setSelectedRiderId(null)
                setReason("");
            } else {
                toast(response.message, { type: 'error' })
                console.log('error in charger-booking-list api', response);
            }
        });

    };

    const fetchList = (page, appliedFilters = {}, rowSelected) => {
        if (page === 1 && Object.keys(appliedFilters).length === 0) {
            setLoading(false);
        } else {
            setLoading(true);
        }
        const obj = {
            userId: userDetails?.user_id,
            email: userDetails?.email,
            page_no: page,
            rowSelected,
            ...appliedFilters,
        };
        postRequestWithToken('ev-road-assistance-offline-booking-list', obj, async (response) => {
            if (response.code === 200) {
                setChargerBookingList(response?.data);
                setTotalPages(response?.total_page || 1);
                setTotalCount(response?.total || 0)
            } else {
                console.log('error in ev-road-assistance-offline-booking-list', response);
            }
            setLoading(false);
        });
    };

    useEffect(() => {
        if (!userDetails || !userDetails.access_token) {
            navigate('/login');
            return;
        }
        fetchList(currentPage, filters, rowSelected);
    }, [currentPage, filters, rowSelected]); //refresh

    const handlePageChange = (pageNumber) => {
        setCurrentPage(pageNumber);
    };
    const fetchFilteredData = (newFilters = {}) => {
        setFilters(newFilters);
        setCurrentPage(1);
    };
    const openModal = (bookingId) => {
        const rsaObj = {
            userId: userDetails?.user_id,
            email: userDetails?.email,
            service_type: 'Roadside Assistance',
        };
        postRequestWithToken('all-rsa-list', rsaObj, async (response) => {
            if (response.code === 200) {
                setRsaList(response?.data)
            } else {
                console.log('error in rsa-listt api', response);
            }
        })
        setSelectedBookingId(bookingId);
        setIsModalOpen(true);
    };
    const closeModal = () => {
        setIsModalOpen(false);
        setSelectedBookingId(null);
    };
    const handleDriverSelect = (driver) => {
        setSelectedDriverId(driver);
    };
    const assignDriver = () => {
        const obj = {
            userId: userDetails?.user_id,
            email: userDetails?.email,
            rsa_id: selectedDriverId,
            booking_id: selectedBookingId
        }
        postRequestWithToken('/ev-road-assistance-assign', obj, async (response) => {

            if (response.code === 200) {

                toast(response.message[0], { type: 'success' })
                setIsModalOpen(false);
                setTimeout(() => {
                    fetchList(currentPage, filters);
                }, 2000);
            } else {
                toast(response.message[0], { type: 'error' })
                // alert(response.message || response.message[0])
                console.log('error in/ev-road-assistance-assign', response);
            }
        })
    }
    const handleRowperPagePage = (limit) => {
        setARowSelected(limit);
    };
    return (
        <div className='main-container'>
            {showBookingModal && (
                <div className={style.modalOverlay}>
                    <div className={style.bookingModal}>
                        <button
                            className={style.closeButton}
                            onClick={() => setShowBookingModal(false)}
                            aria-label="Close modal"
                        >
                            &times;
                        </button>

                        <h3>Is booking completed?</h3>

                        <div className={style.modalActions}>
                            <button
                                className={style.editCancelBtn}
                                onClick={() => handleBookingCompleted(false)}
                            >
                                No
                            </button>

                            <button
                                className={style.editSubmitBtn}
                                onClick={() => handleBookingCompleted(true)}
                            >
                                Yes
                            </button>
                        </div>
                    </div>
                </div>
            )}
            <SubHeader
                heading="EV Road Assistance Offline Leads"
                fetchFilteredData={fetchFilteredData}
                dynamicFilters={dynamicFilters}
                filterValues={filters}
                searchTerm={searchTerm}
                addButtonProps={addButtonProps}
                rowOptions={rowOptions}
                rowSelected={rowSelected}
                handleRowperPagePage={handleRowperPagePage}
                count={totalCount}
            />
            <ToastContainer />

            {loading ? <Loader /> :
                chargerBookingList.length === 0 ? (
                    <EmptyList
                        tableHeaders={["Booking ID", "Booking Date", "Booking Completed Date", "Customer Name", "Price", "Status", "Driver Name", "Action", ""]}
                        message="No data available"
                    />
                ) : (
                    <>
                        <List
                            tableHeaders={["Booking ID", "Booking Date", "Booking Completed Date", "Customer Name", "Price", "Status", "Driver Name", "Action", ""]}
                            listData={chargerBookingList}
                            pageHeading="EV Road Assistance Offline Leads"
                            keyMapping={[
                                { key: 'request_id', label: 'Order ID' },
                                {
                                    key: 'booking_date', label: 'Date', format: (date) => {
                                        return date
                                            ? moment(date).format('DD MMM YYYY')
                                            : '-';
                                    }
                                },
                                {
                                    key: 'booking_completed_date', label: 'Date', format: (date) => {
                                        return date
                                            ? moment(date).format('DD MMM YYYY')
                                            : '-';
                                    }
                                },
                                { key: 'name', label: 'Customer Name' },
                                { key: 'price', label: 'Price', format: (price) => (price ? `₹${formatIndianNumber(Number(price)?.toFixed(2))} ` : '₹0 ') },
                                { key: 'order_status', label: 'Status', format: (status) => statusMapping[status] || status },
                                { key: 'driver_name', label: 'Driver Name' },
                                {
                                    key: 'action',
                                    label: 'Action',
                                    relatedKeys: ['order_status'],
                                    format: (data, key, relatedKeys) => {
                                        const isCancelable = !['C', 'PU', 'RO'].includes(data[relatedKeys[0]]);
                                        return (
                                            <div className="editButtonSection">
                                                {/* View Button (Always Displayed) */}
                                                <img src={View} alt="view" className="viewButton" onClick={() => handleRoadAssistanceBookingDetails(data.request_id)} />
                                                {/* Edit Button (Always Displayed) */}
                                                <img src={Edit} alt="Edit" className="viewButton" onClick={() => handleRoadAssistanceEditBookingDetails(data.request_id)} />

                                            </div>
                                        );
                                    }
                                }
                            ]}
                        />
                        {/* onBookingConfirm={handleConfirm} */}
                        <Pagination
                            currentPage={currentPage}
                            totalPages={totalPages}
                            onPageChange={handlePageChange}
                        />
                    </>
                )}
            {/* <Custommodal
                isOpen={isModalOpen}
                onClose={closeModal}
                driverList={rsaList}
                bookingId={selectedBookingId}
                onSelectDriver={handleDriverSelect}
                onAssignDriver={assignDriver}
            /> */}
            {/* 
            {showPopup && (
                <ModalAssign isOpen={showPopup} onClose={handleClosePopup} onAssign={handleConfirmCancel} buttonName='Submit'>
                    <div className="modalHeading">Reason for Cancellation</div>
                    <textarea id="reason" placeholder="Enter reason" className="modal-textarea" rows="4" value={reason} onChange={handleReasonChange} />
                </ModalAssign>
            )} */}
        </div>
    );
};

export default RSAOfflineleads;
