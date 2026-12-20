variable "domain" {
  type    = string
  default = "sebastienmw.co.uk"
}

variable "location" {
  type    = string
  default = "fsn1"
}

variable "ssh_public_key_path" {
  type = string
}

variable "my_ip" {
  type = string
}

variable "hetzner_api_token" {
  type      = string
  sensitive = true
}

variable "cloudflare_api_token" {
  type      = string
  sensitive = true
}