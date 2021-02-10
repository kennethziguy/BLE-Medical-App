export class RunningNormer {
    constructor(mu_smoothing=0.004, sigma_smoothing= 0.001, n_mu_smooths=2) {
        this.mu_smoothing = mu_smoothing;
        this.sigma_smoothing = sigma_smoothing;
        this.n_mu_smooths = n_mu_smooths;
        this.mu = null;
        this.sigma = null;
    }
    norm_value(raw_value) {
        if(this.mu == null) {
            this.mu = raw_value;
            return 0.0;
        }
        var mu = this.mu;
        for ( var i = 0; i < this.n_mu_smooths; i++ ) {
            mu = (this.mu_smoothing * raw_value) + ((1.0 - this.mu_smoothing) * mu);
        }
        this.mu = mu;
        var sigma = (raw_value - mu) ** 2;
        if(this.sigma == null) {
            if(sigma > 0.0) {
                this.sigma = sigma;
            }
        } else {
            sigma = (this.sigma_smoothing * sigma) + ((1.0 - this.sigma_smoothing) * this.sigma);
            this.sigma = sigma;
        }
        var nval = raw_value - mu;
        if (sigma > 0.0) {
            nval = nval / Math.sqrt(sigma); 
        }
        return Math.min(Math.max(nval, -6.0), 6.0);
    }
}