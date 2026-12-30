import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import moment from 'moment';
import styles from './invoice.module.css';
import logo from '../../../assets/images/Logo.svg';
import html2pdf from 'html2pdf.js';
import Download from '../../../assets/images/Download.svg'
import { formatIndianNumber } from '../../../utils/statusMapping';

const Invoice = ({ title, service, details }) => {
    const handleDownload = () => {
        const invoiceElement = document.getElementById('invoiceToDownload');
        const options = {
            margin: 0.5,
            filename: 'Invoice.pdf',
            image: { type: 'jpeg', quality: 0.98 },
            html2canvas: { scale: 2 },
            jsPDF: { unit: 'in', format: 'a4', orientation: 'portrait' }
        };
        html2pdf().set(options).from(invoiceElement).save();
    };
    console.log(details)
    return (
        <div className={styles.invoiceMainContainer}>
            <div className={styles.invoiceSection} >
                <div className={styles.invoiceDownloadSection}>
                    <div className={styles.invoiceHeading}>{title}</div>
                    <div className={styles.downloadButton} onClick={handleDownload}>
                        <img src={Download} alt="Download" />
                        <span>Download</span>
                    </div>
                </div>
                <div className={styles.container} id="invoiceToDownload">
                    <table className={styles.table} style={{ width: "100%" }}>
                        <tbody>
                            <tr>
                                <td colSpan="2">
                                    <table>
                                        <tr>
                                            <td className={(title == 'Mobile EV Charging Invoice Details' || title == 'Road Assistance Invoice Details') ? styles.logoSection2 : styles.logoSection}>
                                                <img src={logo} alt="company logo" className={styles.logoImage} />
                                                {/* <p>D55-PBU</p>
                                                <p>DUBAI PRODUCTION CITY</p>
                                                <p>Dubai-United Arab Emirates</p>
                                                <p>+971 54279 6424</p> */}
                                                <div className={styles.invoiceDetails2}>
                                                    <p>PLUSX ELECTRIC PRIVATE LIMITED</p>
                                                    <p>Plot No: 664, First Floor, Udyog Vihar-5, Sector-19,  </p>
                                                    <p>Gurugram, Haryana-122016</p>
                                                    <p>{window.location.pathname.startsWith('/electric') ? '+91 98211 33343' : '+91 92059 99563'}</p>
                                                </div>

                                            </td>
                                            <td className={styles.invoiceTitle}>
                                                <p>INVOICE</p>
                                                <div className={styles.bookingId}>
                                                    <p>Booking ID: {details?.booking_id || details?.request_id} </p>
                                                    <p>                                                   GSTIN : 06AAPCP0724J1ZA
                                                    </p>
                                                    <p>                                                   HSN Code: 998714
                                                    </p>
                                                </div>
                                            </td>
                                        </tr>
                                    </table>
                                </td>
                            </tr>
                            <tr>
                                <td colSpan="2">
                                    <table style={{ width: '100%', marginTop: '10px' }}>
                                        <tr>
                                            <td className={styles.billTo}>
                                                <p>Bill To:</p>
                                                <p className={styles.billToName}>{details?.user_name || details?.name}</p>
                                            </td>
                                            <td className={styles.invoiceDetails}>
                                                <p>
                                                    Invoice Date: {moment(details?.invoice_date).format('DD MMM YYYY')}
                                                </p>
                                                <p>
                                                    Invoice No.: {details?.invoice_id}
                                                </p>
                                            </td>
                                        </tr>
                                    </table>
                                </td>
                            </tr>
                            <tr>
                                {title == 'Pick And Drop Invoice Details' && (
                                    <td colSpan="2">
                                        <table style={{ width: '100%', borderSpacing: 0, marginTop: "16px" }}>
                                            <thead>
                                                <tr className={styles.serviceHeader}>
                                                    <th>Item Name</th>
                                                    <th className={styles.amountRightAlign}>Amount</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                <tr className={styles.serviceItem}>
                                                    <td>{service}</td>
                                                    <td className={styles.amountRightAlign}>{details?.currency?.toUpperCase() || 'INR'} {formatIndianNumber(details?.servicePrice?.toFixed(2)) || 39}</td>
                                                </tr>
                                                <tr className={styles.serviceItem}>
                                                    <td>VAT 5%</td>
                                                    <td className={styles.amountRightAlign}>{formatIndianNumber(details?.t_vat_amt?.toFixed(2))}</td>
                                                </tr>
                                                {details?.dis_price > 0 && (
                                                    <tr className={styles.serviceItem}>
                                                        <td>Coupon </td>
                                                        <td className={styles.amountRightAlign}>{formatIndianNumber(details?.dis_price?.toFixed(2))}</td>
                                                    </tr>
                                                )}
                                            </tbody>
                                        </table>
                                    </td>
                                )}
                                {(title == 'Portable Charger Invoice Details') && (
                                    <td colSpan="2">
                                        <table style={{ width: '100%', borderSpacing: 0, marginTop: "16px" }}>
                                            <thead>
                                                <tr className={styles.serviceHeader}>
                                                    <th>Item Name</th>
                                                    <th>Unit Price</th>
                                                    <th>Unit (KW Consumed)</th>
                                                    <th className={styles.amountRightAlign}>Amount</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                <tr className={styles.serviceItem}>
                                                    <td>Dewa Charge</td>
                                                    <td>0.44</td>
                                                    <td>{formatIndianNumber(details?.kw?.toFixed(2))}</td>
                                                    <td className={styles.amountRightAlign}>{formatIndianNumber(details?.kw_dewa_amt?.toFixed(2))}</td>
                                                </tr>
                                                <tr className={styles.serviceItem}>
                                                    <td>CPO Charge</td>
                                                    <td>0.26</td>
                                                    <td>{formatIndianNumber(details?.kw?.toFixed(2))}</td>
                                                    <td className={styles.amountRightAlign}>{formatIndianNumber(details?.kw_cpo_amt?.toFixed(2))}</td>
                                                </tr>

                                                <tr className={styles.serviceItem}>
                                                    <td>Delivery Charge</td>
                                                    <td></td>
                                                    <td></td>
                                                    <td className={styles.amountRightAlign}>{formatIndianNumber(details?.delv_charge?.toFixed(2))}</td>
                                                </tr>
                                                {details?.current_percent == 0 && (
                                                    <tr className={styles.serviceItem}>
                                                        <td>Jump Start </td>
                                                        {/* ({details?.discount+'%'}) */}
                                                        <td></td>
                                                        <td></td>
                                                        <td className={styles.amountRightAlign}>{formatIndianNumber(details?.additional_price?.toFixed(2))}</td>
                                                    </tr>
                                                )}
                                                <tr className={styles.serviceItem}>
                                                    <td>VAT 5%</td>
                                                    <td></td>
                                                    <td></td>
                                                    <td className={styles.amountRightAlign}>{formatIndianNumber(details?.t_vat_amt?.toFixed(2))}</td>
                                                </tr>
                                                {details?.dis_price > 0 && (
                                                    <tr className={styles.serviceItem}>
                                                        <td>Coupon </td>
                                                        {/* ({details?.discount+'%'}) */}
                                                        <td></td>
                                                        <td></td>
                                                        <td className={styles.amountRightAlign}>{formatIndianNumber(details?.dis_price?.toFixed(2))}</td>
                                                    </tr>
                                                )}
                                            </tbody>
                                        </table>
                                    </td>
                                )}
                                {title === "Mobile EV Charging Invoice Details" && (
                                    <td colSpan="2">
                                        <table
                                            style={{
                                                width: "100%",
                                                borderSpacing: 0,
                                                marginTop: "16px",
                                            }}
                                        >
                                            <thead>
                                                <tr className={styles.serviceHeader}>
                                                    <th>Item Name</th>
                                                    <th className={styles.amountRightAlign}>Amount</th>
                                                </tr>
                                            </thead>

                                            <tbody>

                                                <tr className={styles.serviceItem}>
                                                    <td>
                                                        Charging Cost ({Number(details?.package_data?.charging_capacity || 0)} KW ×
                                                        {"₹"}
                                                        {Number(details?.package_data?.price_per_unit || 0)} per unit)
                                                    </td>

                                                    <td className={styles.amountRightAlign}>
                                                        {"₹"} {formatIndianNumber(Number(Number(details?.package_data?.charging_capacity) * Number(details?.package_data?.price_per_unit || 0)?.toFixed(2)))}
                                                    </td>
                                                </tr>

                                                <tr className={styles.serviceItem}>
                                                    <td>Service Fee (as per package)</td>

                                                    <td className={styles.amountRightAlign}>
                                                        {"₹"} {formatIndianNumber(Number(details?.package_data?.service_fee || 0)?.toFixed(2))}
                                                    </td>
                                                </tr>


                                                {details?.package_data?.discount > 0 && (
                                                    <tr className={styles.serviceItem}>
                                                        <td>Discount</td>

                                                        <td className={styles.amountRightAlign}>
                                                            -{"₹"}{" "}
                                                            {formatIndianNumber((details?.package_data?.discount || 0)?.toFixed(2))}
                                                        </td>
                                                    </tr>
                                                )}
                                                <tr className={styles.serviceItem}>
                                                    <td>
                                                        {details?.currency === "AED"
                                                            ? "VAT (5%)"
                                                            : "GST (18%)"}
                                                    </td>

                                                    <td className={styles.amountRightAlign}>
                                                        {"₹"} {formatIndianNumber((details?.package_data?.gst_amount || 0)?.toFixed(2))}
                                                    </td>
                                                </tr>

                                            </tbody>
                                        </table>
                                    </td>
                                )}
                                {title == 'Road Assistance Invoice Details' && (
                                    <td colSpan="2">
                                        <table
                                            style={{
                                                width: "100%",
                                                borderSpacing: 0,
                                                marginTop: "16px",
                                            }}
                                        >
                                            <thead>
                                                <tr className={styles.serviceHeader}>
                                                    <th>Item Name</th>
                                                    <th className={styles.amountRightAlign}>Amount</th>
                                                </tr>
                                            </thead>

                                            <tbody>

                                                <tr className={styles.serviceItem}>
                                                    <td>
                                                        EV Road Assistance
                                                    </td>

                                                    <td className={styles.amountRightAlign}>
                                                        {"₹"} {formatIndianNumber(Number(Number(details?.servicePrice || 0)?.toFixed(2)))}
                                                    </td>
                                                </tr>

                                                {details?.package_data?.discount > 0 && (
                                                    <tr className={styles.serviceItem}>
                                                        <td>Discount</td>

                                                        <td className={styles.amountRightAlign}>
                                                            -{"₹"}{" "}
                                                            {formatIndianNumber((details?.package_data?.discount || 0)?.toFixed(2))}
                                                        </td>
                                                    </tr>
                                                )}
                                                <tr className={styles.serviceItem}>
                                                    <td>
                                                        {"GST (18%)"}
                                                    </td>

                                                    <td className={styles.amountRightAlign}>
                                                        {"₹"} {formatIndianNumber((details?.t_vat_amt || 0)?.toFixed(2))}
                                                    </td>
                                                </tr>

                                            </tbody>
                                        </table>
                                    </td>
                                )}
                            </tr>
                            <tr className={styles.serviceItem}>
                                <td style={{ width: '60%', textAlign: 'left' }}>
                                    <p className={styles.totalAmountLabel}>Total Amount:</p>
                                </td>
                                <td className={styles.amountRightAlign}>
                                    <p className={styles.totalAmountValue}>
                                        {/* {details?.currency?.toUpperCase() || '₹'} {Number(details?.package_data?.amount || 0).toFixed(2)} */}
                                        {'₹'} {formatIndianNumber(Number(details?.price || 0)?.toFixed(2))}
                                    </p>
                                </td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default Invoice;
