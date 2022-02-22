//S3 for public content
resource "aws_s3_bucket" "s3-public" { # Sensitive
  bucket = "cnlp-public-${var.env}-${random_id.s3_content_bucket.dec}"
  force_destroy = "${var.env == "prod" ? "false" : "true"}"
  server_side_encryption_configuration {
    rule {
      apply_server_side_encryption_by_default {
        sse_algorithm     = "AES256"
      }
    }
 }
}

resource "aws_s3_bucket_policy" "allow_public" {
  bucket = aws_s3_bucket.s3-public.id
  policy = data.aws_iam_policy_document.allow_public.json
}

data "aws_iam_policy_document" "allow_public" {
  depends_on = [
    aws_s3_bucket.s3-public,
    aws_s3_bucket_public_access_block.s3-public-permissions
  ]
  statement {
    principals {
      type        = "AWS"
      identifiers = ["*"]
    }

    actions = [
      "s3:GetObject"
      ]

    resources = [
      "${aws_s3_bucket.s3-public.arn}/*",
    ]
  }
}

resource "aws_s3_bucket_public_access_block" "s3-public-permissions" {
  bucket = aws_s3_bucket.s3-public.id

  block_public_acls   = false
  block_public_policy = false
}
