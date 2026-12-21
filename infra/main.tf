resource "hcloud_ssh_key" "me" {
  name       = "personal-website"
  public_key = file(pathexpand(var.ssh_public_key_path))
}

resource "hcloud_firewall" "main" {
  name = "personal-website"

  # http
  rule {
    direction  = "in"
    protocol   = "tcp"
    port       = "80"
    source_ips = ["0.0.0.0/0", "::/0"]
  }

  # https
  rule {
    direction  = "in"
    protocol   = "tcp"
    port       = "443"
    source_ips = ["0.0.0.0/0", "::/0"]
  }

  # ssh from my machine
  rule {
    direction  = "in"
    protocol   = "tcp"
    port       = "22"
    source_ips = ["${var.my_ip}/32"]
  }

  # k8s API from my machine
  rule {
    direction  = "in"
    protocol   = "tcp"
    port       = "6443"
    source_ips = ["${var.my_ip}/32"]
  }
}

resource "hcloud_server" "main" {
  name         = "personal-website"
  image        = "ubuntu-24.04"
  location     = var.location
  ssh_keys     = [hcloud_ssh_key.me.id]
  firewall_ids = [hcloud_firewall.main.id]
  server_type  = "cax21"
}

data "cloudflare_zone" "main" {
  filter = {
    name = var.domain
  }
}

resource "cloudflare_dns_record" "root" {
  zone_id = data.cloudflare_zone.main.id
  name    = var.domain
  type    = "A"
  content = hcloud_server.main.ipv4_address
  ttl     = 1
  proxied = false
}

resource "cloudflare_dns_record" "spf" {
  zone_id = data.cloudflare_zone.main.id
  name    = var.domain
  type    = "TXT"
  content = "\"v=spf1 -all\""
  ttl     = 1
}

resource "cloudflare_dns_record" "dmarc" {
  zone_id = data.cloudflare_zone.main.id
  name    = "_dmarc.${var.domain}"
  type    = "TXT"
  content = "\"v=DMARC1; p=reject;\""
  ttl     = 1
}

resource "cloudflare_r2_bucket" "photos" {
  account_id = data.cloudflare_zone.main.account.id
  name = "sebastienmw-photos"
  location = "weur"
}

resource "cloudflare_r2_custom_domain" "photos" {
  account_id = data.cloudflare_zone.main.account.id
  bucket_name = cloudflare_r2_bucket.photos.name
  domain = "photos.${var.domain}"
  zone_id = data.cloudflare_zone.main.id
  min_tls = "1.2"
  enabled = true
}