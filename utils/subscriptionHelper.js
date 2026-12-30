
async function expireIfNeeded (subscription){
    if(!subscription) return null ;

    if(subscription.status=== 'active' && new Date(subscription.endDate) <= new Date()){
        subscription.status= 'expired';
        await subscription.save();
    }
    return subscription
    
}

module.exports = { expireIfNeeded };